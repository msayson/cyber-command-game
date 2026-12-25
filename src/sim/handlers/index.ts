import type { Choice, GameEvent } from '../../content/schema'
import type { Cast } from '../cast'
import type { GameState } from '../state'
import { revealSectors } from './finalReview'
import { resolveResignation } from './resignation'

export * from './finalReview'
export * from './resignation'

export function runHandler(state: GameState, event: GameEvent, cast: Cast, choice: Choice): void {
  if (event.handler === 'resignation') resolveResignation(state, event, cast, choice)
  else revealSectors(state)
}
