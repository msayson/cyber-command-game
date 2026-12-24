import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { facts } from '../src/content/facts'
import { teammates } from '../src/content/team'
import { eventSchema, roleSchema, type GameEvent } from '../src/content/schema'

const eventsDirectory = path.resolve('src/content/events')
const allowedRoles = roleSchema.options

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

function conditionChecks(condition: unknown, cast: Record<string, string>, errors: string[], eventId: string): void {
  if (!condition || typeof condition !== 'object') {
    return
  }

  const value = condition as {
    month?: number[]
    facts?: string[]
    notFacts?: string[]
    value?: { name: string; above?: number; below?: number }
  }

  if (value.month) {
    const [start, end = start] = value.month
    if (start > end) {
      errors.push(`${eventId}: impossible month range ${start}-${end}`)
    }
  }

  for (const fact of [...(value.facts ?? []), ...(value.notFacts ?? [])]) {
    if (!resolveFact(fact, cast)) {
      errors.push(`${eventId}: unknown fact "${fact}" in a condition`)
    }
  }

  if (value.value) {
    const limit = value.value
    if (limit.above !== undefined && (limit.above < 0 || limit.above > 100)) {
      errors.push(`${eventId}: impossible above limit ${limit.above}`)
    }
    if (limit.below !== undefined && (limit.below < 0 || limit.below > 100)) {
      errors.push(`${eventId}: impossible below limit ${limit.below}`)
    }
  }
}

function collectTextTokens(text: string): string[] {
  return Array.from(text.matchAll(/\{([^}]+)\}/g), (match) => match[1])
}

export function validateEvents(events: GameEvent[]): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  const setFacts = new Set<string>()
  const readFacts = new Set<string>()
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

    const allowedTokens = new Set(['sector', ...Object.keys(cast), ...Object.keys(teammates)])
    const texts = [event.title, event.text]
    for (const variant of event.variants ?? []) {
      conditionChecks(variant.if, cast, errors, event.id)
      texts.push(variant.text)
    }
    for (const choice of event.choices) {
      texts.push(choice.label, choice.tradeoff, choice.result, choice.cause)
      if (choice.requires) {
        conditionChecks(choice.requires, cast, errors, event.id)
      }
      for (const variant of choice.variants ?? []) {
        conditionChecks(variant.if, cast, errors, event.id)
        for (const text of [variant.label, variant.tradeoff, variant.result, variant.cause]) {
          if (text) texts.push(text)
        }
      }
      if (choice.recommendedBy && !Object.prototype.hasOwnProperty.call(cast, choice.recommendedBy)) {
        errors.push(`${event.id}: recommendedBy "${choice.recommendedBy}" is not defined by cast`)
      }
    }

    for (const text of texts) {
      for (const token of collectTextTokens(text)) {
        if (!allowedTokens.has(token)) {
          errors.push(`${event.id}: unknown text token "{${token}}"`)
        }
      }
    }

    const whenRange = event.when.month
    const [start, end = start] = whenRange
    if (start > end) {
      errors.push(`${event.id}: impossible month range ${start}-${end}`)
    }
    for (const fact of [...event.when.facts ?? [], ...event.when.notFacts ?? []]) {
      const resolved = resolveFact(fact, cast)
      if (!resolved) {
        errors.push(`${event.id}: unknown fact "${fact}"`)
      } else {
        readFacts.add(resolved)
      }
    }

    if (event.choices.every((choice) => choice.requires || (choice.cost ?? 0) > 0)) {
      errors.push(`${event.id}: event has no free choice`)
    }

    for (const choice of event.choices) {
      if (choice.id.length === 0) {
        errors.push(`${event.id}: choice ID cannot be empty`)
      }
      for (const effect of choice.effects) {
        if ('if' in effect && effect.if) {
          conditionChecks(effect.if, cast, errors, event.id)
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
          if (!Object.prototype.hasOwnProperty.call(cast, effect.who)
            && !allowedRoles.includes(effect.who as never)
            && !Object.prototype.hasOwnProperty.call(teammates, effect.who)) {
            errors.push(`${event.id}: unknown target "${effect.who}" in ${effect.type}`)
          }
        }
      }
    }
  }

  if (handlerCount > 3) {
    errors.push(`More than 3 custom handlers: found ${handlerCount}`)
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
