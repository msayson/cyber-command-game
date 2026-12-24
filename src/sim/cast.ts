import type { GameEvent } from '../content/schema'
import { teammates, type PronounForm, type TeammateId } from '../content/team'
import type { GameState, SectorId } from './state'

export const teammateIds: readonly TeammateId[] = ['steve', 'nadia', 'tomas']
// Also the tie-break order for weakestSector.
export const sectorIds: readonly SectorId[] = ['hospitals', 'schools', 'agencies']

/** Who or what each of an event's cast names stands for. */
export type Cast = Record<string, TeammateId | SectorId>

export function isTeammate(id: string | undefined): id is TeammateId {
  return teammateIds.includes(id as TeammateId)
}

export function isSector(id: string | undefined): id is SectorId {
  return sectorIds.includes(id as SectorId)
}

function lowest<T>(ids: readonly T[], score: (id: T) => number): T {
  return ids.reduce((best, id) => (score(id) < score(best) ? id : best))
}

/** Resolve the cast once per event, so it can't change while effects are applied. */
export function castEvent(state: GameState, event: GameEvent): Cast {
  const present = teammateIds.filter((id) => !state.teammates[id].left)
  const candidates = present.length > 0 ? present : teammateIds
  const cast: Cast = {}
  for (const [name, role] of Object.entries(event.cast)) {
    switch (role) {
      case 'mostStrained':
        cast[name] = lowest(candidates, (id) => -state.teammates[id].strain)
        break
      case 'leastTrusted':
        cast[name] = lowest(candidates, (id) => state.teammates[id].trust)
        break
      case 'weakestSector':
        cast[name] = lowest(sectorIds, (id) => state.sectors[id].level)
        break
      default:
        cast[name] = state.roles[role]
    }
  }
  return cast
}

export function castTeammate(cast: Cast, name: string): TeammateId {
  const id = cast[name]
  if (!isTeammate(id)) throw new Error(`"${name}" is not a teammate in this event's cast`)
  return id
}

export function castSector(cast: Cast, name: string): SectorId {
  const id = isSector(name) ? name : cast[name]
  if (!isSector(id)) throw new Error(`"${name}" is not a sector or a sector in this event's cast`)
  return id
}

/** Facts about a cast name are stored against the person: lead.x becomes steve.x. */
export function resolveFactName(cast: Cast, fact: string): string {
  const dot = fact.indexOf('.')
  if (dot === -1) return fact
  const id = cast[fact.slice(0, dot)]
  return id ? `${id}${fact.slice(dot)}` : fact
}

export function renderText(text: string, cast: Cast): string {
  return text.replace(/\{([^}]+)\}/g, (token, inner: string) => {
    const [name, form] = inner.split('.')
    const id = name === 'sector' ? Object.values(cast).find(isSector) : cast[name] ?? name
    if (form !== undefined) {
      const word: string | undefined = isTeammate(id)
        ? teammates[id].pronouns[form.toLowerCase() as PronounForm]
        : undefined
      if (!word) return token
      return form[0] === form[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word
    }
    if (isTeammate(id)) return teammates[id].name
    return isSector(id) ? id : token
  })
}
