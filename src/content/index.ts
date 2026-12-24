import { balance } from '../sim/balance'
import { facts } from './facts'
import type { GameEvent } from './schema'
import { roleCast, teammates } from './team'
import { fingerprint } from './version'

// Every file in ./events is an event. Story events play in filename order.
const modules = import.meta.glob<GameEvent>('./events/*.ts', { eager: true, import: 'default' })

export const events: GameEvent[] = Object.keys(modules).sort().map((path) => modules[path])

// Saves made with different content or tuning are refused, so this must change whenever either does.
export const contentVersion = fingerprint([events, facts, teammates, roleCast, balance])

export { facts, teammates, roleCast }
export { eventSchema, choiceSchema, effectSchema, conditionSchema } from './schema'
