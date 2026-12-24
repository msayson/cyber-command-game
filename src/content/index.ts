import placeholderJson from './events/placeholder.json'
import { eventSchema, type GameEvent } from './schema'

export const placeholderEvent: GameEvent = eventSchema.parse(placeholderJson)
