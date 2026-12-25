import type { GameEvent } from '../src/content/schema'
import {
  advanceMonth,
  closeMonth,
  availableChoiceIds,
  balance,
  createInitialState,
  nextEvent,
  playMonth,
  sectorIds,
  teammateIds,
  verdict,
  type Decider,
  type GameState,
  type Verdict,
} from '../src/sim'
import { bot, preview, strategies, type Strategy } from './bots'

export interface StrategyReport {
  games: number
  resigned: number
  stressed: number
  /**
   * Games where someone still on the team ends stretched or worse, or nobody is left to be.
   * A burnout ends the game early, so it counts here without being asked.
   */
  stretched: number
  verdicts: Record<Verdict, number>
  /** Games the player quit before any verdict. */
  burnedOut: number
  /** Games where outside help came up, and how many of those could not afford it. */
  gapHits: number
  helpUnaffordable: number
  /** No-deputy games, by number of good calls. */
  noDeputy: { games: number; resigned: number }[]
}

export interface Report {
  strategies: Record<Strategy, StrategyReport>
  events: Record<string, number>
  choices: Record<string, number>
  dominated: string[]
}

const stressLine = 70

/**
 * The six good calls: the lead doesn't lead event 1 alone, gets at least two conversations in months 2-5,
 * keeps leave, doesn't lead the breach alone, isn't blamed, and outside help covers the month 5 gap.
 */
function goodCalls(state: GameState): number {
  const picked = (eventId: string) => state.causes.find((cause) => cause.eventId === eventId)?.choiceId
  const lead = state.roles.incidentLead
  const talks = state.causes.filter((cause) => cause.month >= 2 && cause.month <= 5
    && (cause.eventId.startsWith('talk-lead-') || cause.eventId === 'gone-quiet')
    && cause.cast.lead === lead)
  const helped = state.causes.some((cause) => cause.eventId.startsWith('gap-hit') && cause.choiceId === 'outside-help')
  return [
    picked('hospital-ransomware') !== 'lead-leads',
    talks.length >= 2,
    picked('leave-cancelled') !== 'accept',
    picked('benefits-breach') !== 'lead-leads',
    picked('press-asks') !== 'name-lead',
    helped,
  ].filter(Boolean).length
}

/** Everything a choice leaves behind that a player could care about. Higher is better. */
function standing(state: GameState): number[] {
  return [
    state.budget,
    state.publicTrust,
    -state.stress,
    ...sectorIds.flatMap((id) => [state.sectors[id].level, Number(state.sectors[id].revealed)]),
    ...teammateIds.flatMap((id) => {
      const { trust, strain, skill, left } = state.teammates[id]
      return [trust, -strain, skill.response, skill.outreach, skill.analysis, Number(!left)]
    }),
  ]
}

interface Comparison { everWorse: boolean; everBetter: boolean }

/**
 * Where a choice can leave the player. Asking a resigning lead why only leads to a second answer,
 * so it is judged by where each of those answers ends up.
 */
function outcomes(state: GameState, event: GameEvent, choiceId: string, events: GameEvent[]): number[][] {
  const after = preview(state, event, choiceId)
  const next = choiceId === 'investigate' ? nextEvent(after, events) : undefined
  if (next?.handler !== 'resignation') return [standing(after)]
  return availableChoiceIds(after, next).map((id) => standing(preview(after, next, id)))
}

/** Tries every option from the same state and records which ones ever come out ahead. */
function compare(state: GameState, event: GameEvent, events: GameEvent[], pairs: Map<string, Comparison>): void {
  const results = availableChoiceIds(state, event).map((id) => [id, outcomes(state, event, id, events)] as const)
  for (const [a, mine] of results) {
    for (const [b, theirs] of results) {
      if (a === b) continue
      const key = `${event.id}: ${a} vs ${b}`
      const seen = pairs.get(key) ?? { everWorse: false, everBetter: false }
      for (const own of mine) {
        for (const other of theirs) {
          if (own.some((value, i) => value < other[i])) seen.everWorse = true
          if (own.some((value, i) => value > other[i])) seen.everBetter = true
        }
      }
      pairs.set(key, seen)
    }
  }
}

export function buildReport(events: GameEvent[], contentVersion: string, games: number, sampled = 1000): Report {
  const report = { strategies: {}, events: {}, choices: {}, dominated: [] } as unknown as Report
  const pairs = new Map<string, Comparison>()
  for (const event of events) {
    report.events[event.id] = 0
    for (const choice of event.choices) report.choices[`${event.id}/${choice.id}`] = 0
  }

  for (const strategy of strategies) {
    const totals: StrategyReport = {
      games, resigned: 0, stressed: 0, stretched: 0, gapHits: 0, helpUnaffordable: 0, burnedOut: 0,
      verdicts: { confirmed: 0, extended: 0, fired: 0 },
      noDeputy: Array.from({ length: 7 }, () => ({ games: 0, resigned: 0 })),
    }
    for (let seed = 0; seed < games; seed += 1) {
      const state = createInitialState(seed, contentVersion)
      const player = bot(strategy, seed)
      let peakStress = state.stress
      const watch = () => { peakStress = Math.max(peakStress, state.stress) }
      const decider: Decider = {
        choose: (event, choiceIds, current) => {
          watch()
          if (event.id.startsWith('gap-hit')) {
            totals.gapHits += 1
            if (!choiceIds.includes('outside-help')) totals.helpUnaffordable += 1
          }
          if (strategy === 'random' && seed < sampled) compare(current, event, events, pairs)
          return player.choose(event, choiceIds, current)
        },
        converse: (conversations, current) => {
          watch()
          return player.converse(conversations, current)
        },
      }
      while (!state.ended) {
        playMonth(state, events, decider)
        watch()
        if (state.month >= 6) break
        closeMonth(state)
        playMonth(state, events, decider)
        watch()
        advanceMonth(state)
      }

      for (const cause of state.causes) {
        report.events[cause.eventId] += 1
        report.choices[`${cause.eventId}/${cause.choiceId}`] += 1
      }
      const resigned = Boolean(state.facts[`${state.roles.incidentLead}.resigning`])
      totals.resigned += Number(resigned)
      totals.stressed += Number(peakStress >= stressLine)
      const quit = state.ending === 'burnout'
      const over = quit || state.ending === 'teamGone'
      const staff = teammateIds.map((id) => state.teammates[id]).filter((mate) => !mate.left)
      totals.stretched += Number(quit || staff.length === 0 || staff.some((mate) => mate.strain >= balance.display.strain[0]))
      totals.burnedOut += Number(quit)
      if (!over) totals.verdicts[verdict(state)] += 1
      // A game that ends in burnout never reaches the lead's decision.
      if (!over && !state.facts.deputy_funded) {
        const row = totals.noDeputy[goodCalls(state)]
        row.games += 1
        row.resigned += Number(resigned)
      }
    }
    report.strategies[strategy] = totals
  }

  report.dominated = [...pairs]
    .filter(([, seen]) => !seen.everBetter && seen.everWorse)
    .map(([key]) => key.replace(' vs ', ' is beaten by '))
  return report
}

export interface Target { name: string; value: string; met: boolean }

const share = (part: number, whole: number) => (whole === 0 ? 0 : part / whole)
const percent = (value: number) => `${(100 * value).toFixed(1)}%`

/** The balance targets the game must meet. */
export function targets(report: Report): Target[] {
  const random = report.strategies.random
  const resigned = share(random.resigned, random.games)
  const stressed = share(random.stressed, random.games)
  const calls = (counts: number[]) => {
    const rows = strategies.flatMap((name) => counts.map((count) => report.strategies[name].noDeputy[count]))
    const games = rows.reduce((sum, row) => sum + row.games, 0)
    return { games, rate: share(rows.reduce((sum, row) => sum + row.resigned, 0), games) }
  }
  const poor = calls([0, 1])
  const good = calls([5, 6])
  const confirmed = Math.max(...strategies.map((name) => share(report.strategies[name].verdicts.confirmed, report.strategies[name].games)))
  const unaffordable = share(random.helpUnaffordable, random.gapHits)
  const confirmedShare = (name: Strategy) => share(report.strategies[name].verdicts.confirmed, report.strategies[name].games)
  const neglect = confirmedShare('neglect-people')
  const caring = confirmedShare('protect-lead')
  const team = confirmedShare('protect-team')
  const others = Math.max(...strategies.filter((name) => name !== 'protect-team').map(confirmedShare))
  const firedShare = (name: Strategy) => share(report.strategies[name].verdicts.fired, report.strategies[name].games)
  const failedShare = (name: Strategy) =>
    share(report.strategies[name].verdicts.fired + report.strategies[name].burnedOut, report.strategies[name].games)
  const rested = strategies.reduce((sum, name) => sum + report.strategies[name].games - report.strategies[name].stretched, 0)
  const never = [...Object.entries(report.events), ...Object.entries(report.choices)].filter(([, count]) => count === 0)
  const verdicts = (['confirmed', 'extended', 'fired'] as const)
    .filter((name) => strategies.some((strategy) => report.strategies[strategy].verdicts[name] > 0))

  return [
    { name: 'Random play: lead resigns in 5-20%', value: percent(resigned), met: resigned >= 0.05 && resigned <= 0.2 },
    { name: 'No deputy, 0-1 good calls: resigns at least 85%', value: `${percent(poor.rate)} of ${poor.games}`, met: poor.games > 0 && poor.rate >= 0.85 },
    { name: 'No deputy, 5-6 good calls: resigns at most 15%', value: `${percent(good.rate)} of ${good.games}`, met: good.games > 0 && good.rate <= 0.15 },
    { name: 'Random play: stress reaches 70 in 5-25%', value: percent(stressed), met: stressed >= 0.05 && stressed <= 0.25 },
    { name: 'No strategy confirmed more than 80%', value: `highest ${percent(confirmed)}`, met: confirmed <= 0.8 },
    { name: 'Neglecting people is confirmed less often than protecting the lead', value: `${percent(neglect)} against ${percent(caring)}`, met: neglect < caring },
    { name: 'Protecting the whole team is confirmed most often', value: `${percent(team)} against at most ${percent(others)}`, met: team > others },
    { name: 'Protecting the whole team is confirmed in at least 40% of games', value: percent(team), met: team >= 0.4 },
    { name: 'Protecting the whole team is fired less often than random play', value: `${percent(firedShare('protect-team'))} against ${percent(firedShare('random'))}`, met: firedShare('protect-team') < firedShare('random') },
    { name: 'Neglecting people ends in dismissal or burnout more often than random play', value: `${percent(failedShare('neglect-people'))} against ${percent(failedShare('random'))}`, met: failedShare('neglect-people') > failedShare('random') },
    { name: 'Overworking the lead brings a resignation', value: percent(share(report.strategies['overwork-lead'].resigned, report.strategies['overwork-lead'].games)), met: share(report.strategies['overwork-lead'].resigned, report.strategies['overwork-lead'].games) >= 0.9 },
    { name: 'Neglecting people can end in burnout', value: percent(share(report.strategies['neglect-people'].burnedOut, report.strategies['neglect-people'].games)), met: report.strategies['neglect-people'].burnedOut > 0 },
    { name: 'Protecting the whole team never ends in burnout', value: `${report.strategies['protect-team'].burnedOut} games`, met: report.strategies['protect-team'].burnedOut === 0 },
    { name: 'Every game ends with someone stretched', value: rested === 0 ? 'all games' : `${rested} games without`, met: rested === 0 },
    { name: 'Outside help affordable in at least 75% of random games', value: percent(1 - unaffordable), met: unaffordable <= 0.25 },
    { name: 'Every event and option appears', value: never.map(([key]) => key).join(', ') || 'all', met: never.length === 0 },
    { name: 'Every verdict is reached', value: verdicts.join(', '), met: verdicts.length === 3 },
    { name: 'No option is worse in every way than another', value: report.dominated.join('; ') || 'none', met: report.dominated.length === 0 },
  ]
}

export function formatReport(report: Report): string {
  const lines = ['Targets']
  for (const target of targets(report)) lines.push(`  ${target.met ? 'PASS' : 'MISS'}  ${target.name}: ${target.value}`)

  lines.push('', 'Strategies (resigned, stress 70+, confirmed / extended / fired, burnout, no outside help)')
  for (const name of strategies) {
    const totals = report.strategies[name]
    const of = (count: number) => percent(share(count, totals.games))
    lines.push(`  ${name.padEnd(15)} ${of(totals.resigned)}, ${of(totals.stressed)}, `
      + `${of(totals.verdicts.confirmed)} / ${of(totals.verdicts.extended)} / ${of(totals.verdicts.fired)}, burnout ${of(totals.burnedOut)}, `
      + percent(share(totals.helpUnaffordable, totals.gapHits)))
  }

  lines.push('', 'No deputy, resignation by good calls')
  for (let count = 0; count <= 6; count += 1) {
    const rows = strategies.map((name) => report.strategies[name].noDeputy[count])
    const games = rows.reduce((sum, row) => sum + row.games, 0)
    lines.push(`  ${count}: ${percent(share(rows.reduce((sum, row) => sum + row.resigned, 0), games))} of ${games}`)
  }

  const total = strategies.reduce((sum, name) => sum + report.strategies[name].games, 0)
  lines.push('', 'Appearances (share of all games)')
  for (const [id, count] of Object.entries(report.events)) {
    const options = Object.entries(report.choices)
      .filter(([key]) => key.startsWith(`${id}/`))
      .map(([key, times]) => `${key.slice(id.length + 1)} ${percent(share(times, total))}${times === 0 ? ' NEVER' : ''}`)
    lines.push(`  ${id} ${percent(share(count, total))}${count === 0 ? ' NEVER' : ''}: ${options.join(', ')}`)
  }
  return lines.join('\n')
}
