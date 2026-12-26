// The game as the screens see it: the rules state plus what is on screen. No React, no DOM.
import { z } from 'zod'
import { contentVersion, events, teammates } from '../content'
import type { GameEvent } from '../content/schema'
import type { TeammateId } from '../content/team'
import {
  briefings, burnout, conversationDistracted, conversationPicker, intro, dismissal, labels, memo, teamGone, monthEnd, pause, reactionText, reviewText, sectorNames, sectorWords, unfunded, verdicts,
} from '../content/ui'
import {
  advanceMonth,
  applyChoice,
  balance,
  availableConversations,
  castEvent,
  castTeammate,
  choiceOffers,
  checkLimitBeforeReview, choiceText, type Cast,
  closeMonth,
  createInitialState,
  deserializeSave,
  finalReview,
  isDistracted,
  matchesCondition,
  nextEvent,
  publicTrustCosts,
  renderText,
  reviewProblems,
  sectorIds,
  serializeSave,
  teammateIds,
  type GameState,
} from '../sim'
import { mood, moods, word, type Mood } from './portraits'

const snapshotSchema = z.object({
  publicTrust: z.number(),
  stress: z.number(),
  sectors: z.record(z.string(), z.number()),
  teammates: z.record(z.string(), z.object({ trust: z.number(), strain: z.number(), response: z.number(), left: z.boolean().optional() })),
})

const viewSchema = z.discriminatedUnion('kind', [
  /** `team` is the second page, which introduces the teammates. */
  z.object({ kind: z.literal('intro'), team: z.boolean().optional() }),
  z.object({ kind: z.literal('briefing') }),
  z.object({ kind: z.literal('decide'), conversationId: z.string().nullable() }),
  z.object({
    kind: z.literal('result'),
    title: z.string(),
    choice: z.string(),
    result: z.string(),
    note: z.string().optional(),
    reactions: z.array(z.object({
      id: z.enum(teammateIds),
      mood: z.enum(moods),
      text: z.string(),
      readings: z.array(z.object({ label: z.string(), value: z.string(), change: z.number() })).optional(),
    })),
  }),
  z.object({
    kind: z.literal('month-end'),
    month: z.number(),
    notes: z.array(z.string()),
    /** Which way each teammate moved over the month: 1 up, -1 down. */
    moved: z.partialRecord(z.enum(teammateIds), z.object({ trust: z.number(), strain: z.number() })),
  }),
  z.object({ kind: z.literal('review') }),
])

type Snapshot = z.infer<typeof snapshotSchema>
export type View = z.infer<typeof viewSchema>

export interface Session {
  state: GameState
  view: View
  /** How things stood when the month began, for the month-end report. */
  monthStart: Snapshot
}

export interface ShownChoice {
  id: string
  label: string
  tradeoff: string
  price: string | null
  disabled: boolean
}

export interface Reaction {
  id: TeammateId
  mood: Mood
  /** What changed, or how they ended up. */
  text: string
  /** Arrows for what moved, with the level beside them at month end. -2 is a sharp fall. */
  readings?: { label: string; value: string; change: number }[]
}

/** `cast` lists the teammates involved. With `reactions`, their portraits come with words. */
export type Scene = { title: string; paragraphs: string[]; cast: TeammateId[]; reactions?: Reaction[] } & (
  | { type: 'event'; id: string; choices: ShownChoice[] }
  | { type: 'conversations'; options: { id: string; with: string; title: string }[] }
  | { type: 'page'; button: string | null }
)

/** The teammates a set of raw texts names through their tokens, in team order. */
function named(texts: string[], cast: Record<string, string>): TeammateId[] {
  const found = new Set([...texts.join(' ').matchAll(/\{(\w+)(?:\.\w+)?\}/g)].map(([, name]) => cast[name] ?? name))
  return teammateIds.filter((id) => found.has(id))
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (token, key: string) => String(values[key] ?? token))
}

function snapshot(state: GameState): Snapshot {
  return {
    publicTrust: state.publicTrust,
    stress: state.stress,
    sectors: Object.fromEntries(sectorIds.map((id) => [id, state.sectors[id].level])),
    teammates: Object.fromEntries(teammateIds.map((id) => {
      const { trust, strain, skill, left } = state.teammates[id]
      return [id, { trust, strain, response: skill.response, left }]
    })),
  }
}

export function newSession(seed: number): Session {
  const state = createInitialState(seed, contentVersion)
  return { state, view: { kind: 'intro' }, monthStart: snapshot(state) }
}

/** The event waiting for a decision, if the player is at one. */
function pending(session: Session): GameEvent | undefined {
  if (session.view.kind !== 'decide') return undefined
  const { conversationId } = session.view
  return conversationId ? events.find((event) => event.id === conversationId) : nextEvent(session.state, events)
}

/** How each teammate a choice affected takes it. */
function reactionsTo(before: GameState, after: GameState): Reaction[] {
  return teammateIds.flatMap((id) => {
    const was = before.teammates[id]
    const now = after.teammates[id]
    // Effects can still land on someone who has gone. There is nothing to show for them.
    if (was.left) return []
    if (now.left) return [{ id, mood: mood(now), text: reactionText.left }]
    const trust = now.trust - was.trust
    const strain = now.strain - was.strain
    const learned = Object.values(now.skill).reduce((a, b) => a + b, 0) > Object.values(was.skill).reduce((a, b) => a + b, 0)
    const fell = -trust >= balance.angryTrustFall
    const readings = [
      { label: labels.trustShort, value: '', change: fell ? -2 : Math.sign(trust) },
      // Shown as energy, so that up is good here as it is for trust.
      { label: labels.energy, value: '', change: 0 - Math.sign(strain) },
    ].filter((reading) => reading.change !== 0)
    if (readings.length === 0 && !learned) return []
    const shown = trust > 0 ? 'proud' : fell ? 'angry' : trust < 0 ? 'worried' : mood(now)
    return [{ id, mood: shown, text: learned ? reactionText.skillUp : '', readings }]
  })
}

/** How every teammate stands now. */
function standing(state: GameState): Reaction[] {
  return teammateIds.map((id) => {
    const mate = state.teammates[id]
    const text = mate.left
      ? reactionText.left
      : fill(reactionText.state, { trust: word('trust', mate.trust), strain: word('strain', mate.strain) })
    return { id, mood: mood(mate), text }
  })
}

/** How every teammate stands, with which way they moved this month. */
function monthCards(state: GameState, moved: Extract<View, { kind: 'month-end' }>['moved']): Reaction[] {
  return standing(state).map((item) => {
    const mate = state.teammates[item.id]
    const move = moved[item.id]
    if (mate.left || !move) return item
    return {
      ...item,
      text: '',
      readings: [
        { label: labels.trustShort, value: word('trust', mate.trust), change: move.trust },
        // Shown as energy, so that up is good here as it is for trust.
        { label: labels.energy, value: word('strain', mate.strain), change: 0 - move.strain },
      ],
    }
  })
}

const withReactions = (screen: Scene, reactions: Reaction[]): Scene =>
  ({ ...screen, cast: reactions.map((item) => item.id), reactions })

/** Teammates' trust and strain are shown on their cards, so the notes leave them out. */
function monthMoves(before: Snapshot, state: GameState) {
  return Object.fromEntries(teammateIds.map((id) => {
    const { trust, strain } = state.teammates[id]
    return [id, { trust: Math.sign(trust - before.teammates[id].trust), strain: Math.sign(strain - before.teammates[id].strain) }]
  }))
}

function monthNotes(before: Snapshot, state: GameState, quit: TeammateId[]): string[] {
  const notes: string[] = []
  const moved = (change: number, up: string, down: string, values: Record<string, string> = {}) => {
    if (change !== 0) notes.push(fill(change > 0 ? up : down, values))
  }
  moved(state.publicTrust - before.publicTrust, monthEnd.publicUp, monthEnd.publicDown)
  moved(state.stress - before.stress, monthEnd.stressUp, monthEnd.stressDown)
  notes.push(...quit.map((id) => fill(monthEnd.quit, { name: teammates[id].name })))
  for (const id of teammateIds) {
    const { skill, left } = state.teammates[id]
    if (!left && skill.response > before.teammates[id].response) {
      notes.push(fill(monthEnd.trained, { name: teammates[id].name }))
    }
  }
  for (const id of sectorIds) {
    // A sector nobody has looked at keeps its secret.
    if (!state.sectors[id].revealed) continue
    moved(state.sectors[id].level - before.sectors[id], monthEnd.sectorUp, monthEnd.sectorDown, { sector: sectorNames[id] })
  }
  const teamMoved = Object.entries(monthMoves(before, state))
    .some(([id, move]) => !state.teammates[id as TeammateId].left && (move.trust !== 0 || move.strain !== 0))
  return notes.length > 0 || teamMoved ? notes : [monthEnd.quiet]
}

/** Works out what follows. Mirrors playMonth: events first, then one conversation, then month end. */
function step(session: Session): Session {
  const state = structuredClone(session.state)
  const at = (view: View, monthStart = session.monthStart): Session => ({ state, view, monthStart })

  const talked = state.causes.some((cause) =>
    cause.month === state.month && events.some((event) => event.id === cause.eventId && event.kind === 'conversation'))
  checkLimitBeforeReview(state, nextEvent(state, events))
  if (!talked && !state.ended && !state.closing) {
    if (nextEvent(state, events) || availableConversations(state, events).length > 0) {
      return at({ kind: 'decide', conversationId: null })
    }
  }
  if (state.ended || state.month >= 6) return at({ kind: 'review' })

  const month = state.month
  closeMonth(state)
  if (state.ended) return at({ kind: 'review' })
  // A resignation is answered before the month is reported and the next one begins.
  if (nextEvent(state, events)) return at({ kind: 'decide', conversationId: null })
  advanceMonth(state)
  const quit = teammateIds.filter((id) => state.teammates[id].left && !session.monthStart.teammates[id].left)
  const notes = monthNotes(session.monthStart, state, quit)
  return at({ kind: 'month-end', month, notes, moved: monthMoves(session.monthStart, state) }, snapshot(state))
}

/** Moves past a screen with nothing to decide. */
export function proceed(session: Session): Session {
  switch (session.view.kind) {
    case 'intro':
      return { ...session, view: session.view.team ? { kind: 'briefing' } : { kind: 'intro', team: true } }
    case 'month-end':
      return { ...session, view: { kind: 'briefing' } }
    case 'briefing':
    case 'result':
      return step(session)
    default:
      return session
  }
}

export function pick(session: Session, conversationId: string): Session {
  return { ...session, view: { kind: 'decide', conversationId } }
}

export function choose(session: Session, choiceId: string): Session {
  const event = pending(session)
  const option = event?.choices.find((item) => item.id === choiceId)
  if (!event || !option) throw new Error(`There is no choice "${choiceId}" to make here`)
  const state = structuredClone(session.state)
  const cast = castEvent(state, event)
  const text = choiceText(state, option, cast)
  const title = renderText(titleOf(state, event, cast), cast)
  applyChoice(state, event, option, cast)
  // A game over is shown at once.
  if (state.ending === 'burnout' || state.ending === 'teamGone') return { ...session, state, view: { kind: 'review' } }
  const reactions = reactionsTo(session.state, state)
  const note = event.kind === 'conversation' && isDistracted(session.state) ? conversationDistracted : undefined
  return { ...session, state, view: { kind: 'result', title, choice: text.label, result: text.result, note, reactions } }
}

const titleOf = (state: GameState, event: GameEvent, cast: Cast) =>
  event.variants?.find((item) => matchesCondition(state, cast, item.if))?.title ?? event.title

function eventScene(state: GameState, event: GameEvent): Scene {
  const cast = castEvent(state, event)
  const variant = event.variants?.find((item) => matchesCondition(state, cast, item.if))
  const offers = choiceOffers(state, event)
  const conversationWith = event.kind === 'conversation' ? castTeammate(cast, event.with ?? '') : undefined
  const title = titleOf(state, event, cast)
  return {
    cast: conversationWith ? [conversationWith] : named([title, variant?.text ?? event.text], cast),
    type: 'event',
    id: event.id,
    title: renderText(title, cast),
    paragraphs: renderText(variant?.text ?? event.text, cast).split('\n\n'),
    choices: event.choices.flatMap((option) => {
      const { cost, status } = offers.find((offer) => offer.id === option.id)!
      // A locked choice is one the player has not earned, so it is not shown at all.
      if (status === 'locked') return []
      const { label, tradeoff } = choiceText(state, option, cast)
      const disabled = status !== 'available'
      const priced = cost > 0 ? fill(status === 'unaffordable' ? labels.unaffordable : labels.cost, { cost, budget: state.budget }) : null
      const price = status === 'tired' ? labels.tooTired : priced
      return [{ id: option.id, label, tradeoff, price, disabled }]
    }),
  }
}

const page = (title: string, paragraphs: string[], button: string | null = labels.continue, cast: TeammateId[] = []): Scene =>
  ({ type: 'page', title, paragraphs, button, cast })

/** What the main part of the screen shows. */
export function scene(session: Session): Scene | undefined {
  const { state, view } = session
  const names = {
    lead: state.roles.incidentLead,
    partner: state.roles.partnerLead,
    junior: state.roles.junior,
  }
  switch (view.kind) {
    case 'intro': {
      const { heading, paragraphs, button } = intro.pages[view.team ? 1 : 0]
      return page(heading, paragraphs, button, view.team ? [...teammateIds] : [])
    }
    case 'briefing': {
      const briefing = briefings[state.month]
      const gone = state.teammates[state.roles.incidentLead].left
      const paragraphs = (gone && briefing.withoutLead) || briefing.paragraphs
      const { hospitals_funded: hospitals, schools_funded: schools } = state.facts
      const missed = unfunded[!hospitals ? 'hospitals' : !schools ? 'schools' : 'deputy']
      return page(briefing.title, paragraphs.map((text) => renderText(fill(text, { unfunded: missed }), names)), labels.continue, named(paragraphs, names))
    }
    case 'decide': {
      const event = pending(session)
      if (event) return eventScene(state, event)
      const open = availableConversations(state, events).map((item) => ({ item, cast: castEvent(state, item) }))
      const partner = ({ item, cast }: (typeof open)[number]) => castTeammate(cast, item.with ?? '')
      // Events come in file order. Show people in team order, as everywhere else.
      open.sort((a, b) => teammateIds.indexOf(partner(a)) - teammateIds.indexOf(partner(b)))
      const present = new Set(open.map(partner))
      return {
        type: 'conversations',
        ...conversationPicker,
        cast: teammateIds.filter((id) => present.has(id)),
        options: open.map(({ item, cast }) =>
          ({ id: item.id, with: renderText(`{${item.with}}`, cast), title: renderText(item.title, cast) })),
      }
    }
    case 'result':
      return withReactions(page(view.title, [view.choice, view.result, ...(view.note ? [view.note] : [])]), view.reactions)
    case 'month-end':
      return withReactions(page(fill(monthEnd.title, { month: view.month }), view.notes), monthCards(state, view.moved))
    case 'review': {
      if (state.ending === 'burnout' || state.ending === 'teamGone') return gameOverScene(state)
      const { verdict, causes } = finalReview(structuredClone(state))
      const problems = reviewProblems(state)
      // Quote what the board held against the player: public trust, if that was part of it.
      const overPublic = verdict === 'fired' && problems.some((problem) => problem.kind === 'public')
      const [opening, ...rest] = verdicts[verdict].paragraphs
      return withReactions(page(verdicts[verdict].title, [
        opening,
        ...(verdict === 'fired' ? [dismissalLine(state, problems)] : []),
        ...rest,
        ...(verdict === 'extended' ? [pauseLine(state)] : []),
        ...teammateIds.filter((id) => state.teammates[id].left).map((id) => fill(reviewText.left, { name: teammates[id].name })),
        overPublic ? reviewText.publicCauses : reviewText.causes,
        ...(overPublic ? publicTrustCosts(state) : causes).map((cause) => cause.cause),
        reviewText.sectors,
        ...sectorIds.map((id) => fill(reviewText.sectorLine, { sector: sectorNames[id], level: sectorWords[state.sectors[id].level - 1] })),
        ...(fixedWrongThing(state) ? [reviewText.wrongThing] : []),
      ], null), standing(state))
    }
  }
}

const listed = (names: string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join('')

/** Why the board held back. Two problems mean dismissal, so an extension has at most one. */
function pauseLine(state: GameState): string {
  const [problem] = reviewProblems(state)
  if (!problem) return pause.almost
  if ('sectors' in problem) {
    return fill(pause.exposed, { names: listed(problem.sectors.map((id) => sectorNames[id].toLowerCase())) })
  }
  if (!('teammates' in problem)) return pause[problem.kind]
  const key = problem.kind === 'left' && problem.teammates.length > 1 ? 'leftSeveral' : problem.kind
  return fill(pause[key], { names: listed(problem.teammates.map((id) => teammates[id].name)) })
}

/** Why the board let the player go, with every problem it found. */
function dismissalLine(state: GameState, problems: ReturnType<typeof reviewProblems>): string {
  const reasons = problems.map((problem) => {
    if (problem.kind === 'public') {
      return state.publicTrust < balance.review.firedBelowPublicTrust ? dismissal.public : dismissal.publicWeak
    }
    if ('sectors' in problem) return fill(dismissal.exposed, { names: listed(problem.sectors.map((id) => sectorNames[id].toLowerCase())) })
    if (!('teammates' in problem)) return dismissal[problem.kind]
    return fill(dismissal[problem.kind], { names: listed(problem.teammates.map((id) => teammates[id].name)) })
  })
  return [reasons.length > 1 ? dismissal.several : dismissal.one, ...reasons].join(' ')
}

/** No verdict: the game ended before the board could give one. */
function gameOverScene(state: GameState): Scene {
  const { causes } = finalReview(structuredClone(state))
  const burnt = state.ending === 'burnout'
  // Quote what piled the stress on. Monthly pressure has no choice behind it, so fall back to the rest.
  const stressful = state.causes.filter((cause) => events.find((event) => event.id === cause.eventId)?.choices
    .find((choice) => choice.id === cause.choiceId)?.effects
    .some((effect) => effect.type === 'stress' && !effect.size.startsWith('-')))
  const quoted = burnt && stressful.length > 0 ? stressful.slice(-causes.length) : causes
  const ending = burnt ? burnout : teamGone
  return withReactions(page(ending.title, [
    ...ending.paragraphs,
    ...(burnt ? [memo.heading, ...advice(state)] : []),
    reviewText.causes,
    ...quoted.map((cause) => cause.cause),
  ], labels.newGame), standing(state))
}

function advice(state: GameState): string[] {
  const staff = teammateIds.map((id) => ({ ...state.teammates[id], name: teammates[id].name }))
  const needsDeputy = !state.facts.deputy_funded && !state.teammates[state.roles.incidentLead].left
  const gone = staff.filter((mate) => mate.left)
  return [
    ...(needsDeputy ? [memo.deputy] : []),
    ...sectorIds.filter((id) => state.sectors[id].level === 1).map((id) => fill(memo.sector, { sector: sectorNames[id] })),
    ...(gone.length > 1 ? [memo.goneSeveral] : gone.map((mate) => fill(memo.gone, { name: mate.name }))),
    ...staff.filter((mate) => !mate.left && mate.strain >= balance.display.strain[1])
      .map((mate) => fill(memo.worn, { name: mate.name })),
    ...memo.always,
  ]
}

/** Someone has left, the agencies are Exposed, or at least two sectors are. */
function fixedWrongThing(state: GameState): boolean {
  const exposed = sectorIds.filter((id) => state.sectors[id].level <= 1)
  return teammateIds.some((id) => state.teammates[id].left) || exposed.includes('agencies') || exposed.length >= 2
}

const storedSchema = z.object({ save: z.string(), view: viewSchema, monthStart: snapshotSchema })

export function store(session: Session): string {
  return JSON.stringify({ save: serializeSave(session.state), view: session.view, monthStart: session.monthStart })
}

export function load(stored: string): Session {
  let data: unknown
  try {
    data = JSON.parse(stored)
  } catch {
    throw new Error('Incompatible save: it could not be read')
  }
  const parsed = storedSchema.safeParse(data)
  if (!parsed.success) throw new Error('Incompatible save: unsupported save format')
  const { save, view, monthStart } = parsed.data
  return { state: deserializeSave(save, contentVersion), view, monthStart }
}
