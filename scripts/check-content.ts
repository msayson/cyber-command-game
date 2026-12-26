import { balance } from '../src/sim/balance'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { facts, ruleFacts, ruleSetFacts } from '../src/content/facts'
import { pronounForms, teammates } from '../src/content/team'
import { eventSchema, roleSchema, type GameCondition, type GameEvent } from '../src/content/schema'

const eventsDirectory = path.resolve('src/content/events')
const allowedRoles = roleSchema.options
const sectors = ['hospitals', 'schools', 'agencies']
// The only event allowed to have no free choice: it comes before any spending.
const noFreeChoiceAllowed = 'fund-two-of-three'

function isCastTeammate(name: string, cast: Record<string, string>): boolean {
  return Object.hasOwn(cast, name) && cast[name] !== 'weakestSector'
}

function isSectorTarget(name: string, cast: Record<string, string>): boolean {
  return sectors.includes(name) || (Object.hasOwn(cast, name) && cast[name] === 'weakestSector')
}

function resolveFact(fact: string, cast: Record<string, string>): string | null {
  if (Object.prototype.hasOwnProperty.call(facts, fact)) {
    return fact
  }

  const separator = fact.indexOf('.')
  if (separator === -1) {
    return null
  }

  const castName = fact.slice(0, separator)
  const leaf = fact.slice(separator + 1)
  if (!Object.prototype.hasOwnProperty.call(cast, castName)) {
    return null
  }

  return Object.prototype.hasOwnProperty.call(facts, leaf) ? leaf : null
}

function conditionChecks(
  value: GameCondition,
  cast: Record<string, string>,
  errors: string[],
  eventId: string,
  readFacts: Set<string>,
): void {
  if (value.month) {
    const [start, end = start] = value.month
    if (start > end) {
      errors.push(`${eventId}: impossible month range ${start}-${end}`)
    }
  }

  for (const fact of [...(value.facts ?? []), ...(value.notFacts ?? []), ...(value.anyFacts ?? [])]) {
    const resolved = resolveFact(fact, cast)
    if (!resolved) {
      errors.push(`${eventId}: unknown fact "${fact}" in a condition`)
    } else {
      readFacts.add(resolved)
    }
  }

  for (const person of value.people ?? []) {
    if (!isCastTeammate(person.who, cast)) {
      errors.push(`${eventId}: unknown target "${person.who}" in a condition`)
    }
  }
  for (const item of [...(value.sectors ?? []), ...(value.anySectors ?? [])]) {
    if (!isSectorTarget(item.sector, cast)) {
      errors.push(`${eventId}: unknown sector "${item.sector}" in a condition`)
    }
  }

  // `above` and `below` are exclusive, so a limit must leave at least one reachable value.
  const limits = [
    ...(value.value ? [{ ...value.value, min: 0, max: value.value.name === 'budget' ? Infinity : 100 }] : []),
    ...(value.people ?? []).map((item) => ({ ...item, min: 0, max: item.stat === 'trust' || item.stat === 'strain' ? 100 : 5 })),
    ...[...(value.sectors ?? []), ...(value.anySectors ?? [])].map((item) => ({ ...item, min: 1, max: 3 })),
  ]
  for (const { above, below, min, max } of limits) {
    if (Math.max(min, (above ?? -Infinity) + 1) > Math.min(max, (below ?? Infinity) - 1)) {
      errors.push(`${eventId}: impossible limit above ${above ?? 'none'}, below ${below ?? 'none'}`)
    }
  }
}

function collectTextTokens(text: string): string[] {
  return Array.from(text.matchAll(/\{([^}]+)\}/g), (match) => match[1])
}

export function validateEvents(events: GameEvent[]): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  const setFacts = new Set<string>(ruleSetFacts)
  const readFacts = new Set<string>(Object.values(ruleFacts))
  let handlerCount = 0

  for (const event of events) {
    if (ids.has(event.id)) {
      errors.push(`Duplicate event ID "${event.id}"`)
    }
    ids.add(event.id)

    if (event.handler) {
      handlerCount += 1
    }

    const cast = event.cast
    for (const [castName, role] of Object.entries(cast)) {
      if (!allowedRoles.includes(role)) {
        errors.push(`${event.id}: unknown role "${role}" for cast name "${castName}"`)
      }
    }

    const allowedTokens = new Set([...Object.keys(cast), ...Object.keys(teammates)])
    for (const name of [...Object.keys(cast), ...Object.keys(teammates)]) {
      if (cast[name] === 'weakestSector') continue
      for (const form of pronounForms) {
        allowedTokens.add(`${name}.${form}`)
        allowedTokens.add(`${name}.${form[0].toUpperCase()}${form.slice(1)}`)
      }
    }
    if (Object.values(cast).includes('weakestSector')) allowedTokens.add('sector')
    const texts = [event.title, event.text]
    for (const variant of event.variants ?? []) {
      conditionChecks(variant.if, cast, errors, event.id, readFacts)
      texts.push(variant.text, ...(variant.title ? [variant.title] : []))
    }
    for (const choice of event.choices) {
      texts.push(choice.label, choice.tradeoff, choice.result, choice.cause)
      if (choice.requires) {
        conditionChecks(choice.requires, cast, errors, event.id, readFacts)
      }
      for (const variant of choice.variants ?? []) {
        conditionChecks(variant.if, cast, errors, event.id, readFacts)
        for (const text of [variant.label, variant.tradeoff, variant.result, variant.cause]) {
          if (text) texts.push(text)
        }
      }
      for (const field of ['recommendedBy', 'handledBy'] as const) {
        const name = choice[field]
        if (name && !isCastTeammate(name, cast)) {
          errors.push(`${event.id}: ${field} "${name}" is not a teammate in the cast`)
        }
      }
    }

    for (const text of texts) {
      for (const token of collectTextTokens(text)) {
        if (!allowedTokens.has(token)) {
          errors.push(`${event.id}: unknown text token "{${token}}"`)
        }
      }
    }

    conditionChecks(event.when, cast, errors, event.id, readFacts)

    if (event.kind === 'conversation' ? !isCastTeammate(event.with ?? '', cast) : event.with) {
      errors.push(`${event.id}: a conversation, and only a conversation, needs "with" set to a teammate in the cast`)
    }

    const gates = event.choices.flatMap((choice) => (choice.requires?.value?.name === 'stress' ? [choice.requires.value] : []))
    if (gates.some((gate) => gate.below !== balance.stress.carefulLostAt)) {
      errors.push(`${event.id}: a stress gate must be below ${balance.stress.carefulLostAt}`)
    }
    if (gates.length > 0 && event.choices.filter((choice) => !choice.requires && !choice.cost).length < 2) {
      errors.push(`${event.id}: needs two options open at any stress`)
    }

    if (event.id !== noFreeChoiceAllowed && event.choices.every((choice) => choice.requires || (choice.cost ?? 0) > 0)) {
      errors.push(`${event.id}: event has no free choice`)
    }

    for (const choice of event.choices) {
      if (choice.id.length === 0) {
        errors.push(`${event.id}: choice ID cannot be empty`)
      }
      for (const effect of choice.effects) {
        if ('if' in effect && effect.if) {
          conditionChecks(effect.if, cast, errors, event.id, readFacts)
        }
        if (effect.type === 'remember' || effect.type === 'schedule') {
          const resolved = resolveFact(effect.fact, cast)
          if (!resolved) {
            errors.push(`${event.id}: unknown fact "${effect.fact}" in ${effect.type}`)
          } else {
            setFacts.add(resolved)
          }
        }
        if (effect.type === 'forget') {
          const resolved = resolveFact(effect.fact, cast)
          if (!resolved) {
            errors.push(`${event.id}: unknown fact "${effect.fact}" in forget`)
          } else {
            readFacts.add(resolved)
          }
        }
        if (effect.type === 'trust' || effect.type === 'strain' || effect.type === 'skill' || effect.type === 'busy') {
          const isBusyPlayer = effect.type === 'busy' && effect.who === 'player'
          if (!isBusyPlayer && !isCastTeammate(effect.who, cast)) {
            errors.push(`${event.id}: unknown target "${effect.who}" in ${effect.type}`)
          }
        }
        if ((effect.type === 'security' || effect.type === 'reveal') && !isSectorTarget(effect.sector, cast)) {
          errors.push(`${event.id}: unknown sector "${effect.sector}" in ${effect.type}`)
        }
      }
    }
  }

  if (handlerCount > 5) {
    errors.push(`More than 5 custom handlers: found ${handlerCount}`)
  }

  for (const [factId] of Object.entries(facts)) {
    if (!setFacts.has(factId)) {
      errors.push(`Fact "${factId}" is never set`)
    }
    if (!readFacts.has(factId)) {
      errors.push(`Fact "${factId}" is never read`)
    }
  }

  return errors
}

export async function checkContentDirectory(): Promise<string[]> {
  const errors: string[] = []
  const filenames = (await readdir(eventsDirectory)).filter((filename) => filename.endsWith('.ts'))
  const events: GameEvent[] = []
  const ids = new Set<string>()

  if (filenames.length === 0) {
    return ['No event files found']
  }

  for (const filename of filenames) {
    const filePath = path.join(eventsDirectory, filename)
    try {
      const module = await import(filePath)
      const result = eventSchema.safeParse(module.default)
      if (!result.success) {
        errors.push(`Invalid event file: ${filePath}`)
        for (const issue of result.error.issues) {
          errors.push(`  ${issue.path.join('.')}: ${issue.message}`)
        }
        continue
      }
      if (ids.has(result.data.id)) {
        errors.push(`Duplicate event ID "${result.data.id}"`)
      }
      ids.add(result.data.id)
      events.push(result.data)
    } catch (error) {
      errors.push(`Could not load event file ${filePath}: ${String(error)}`)
    }
  }

  errors.push(...validateEvents(events))
  return errors
}

async function run(): Promise<void> {
  const errors = await checkContentDirectory()
  if (errors.length > 0) {
    for (const error of errors) console.error(error)
    process.exitCode = 1
  } else {
    const filenames = (await readdir(eventsDirectory)).filter((filename) => filename.endsWith('.ts'))
    console.log(`Validated ${filenames.length} event file(s).`)
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  run().catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
}
