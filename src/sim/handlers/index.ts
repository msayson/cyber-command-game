import type { Choice, GameEvent } from '../../content/schema'
import type { GameState } from '../state'
import { revealSectors } from './finalReview'
import { resolveResignation } from './resignation'

export * from './finalReview'
export * from './resignation'

export function runHandler(state: GameState, handler: NonNullable<GameEvent['handler']>, choice: Choice): void {
  if (handler === 'resignation') resolveResignation(state, choice)
  else revealSectors(state)
}
