import type { GameEvent } from './schema'

// Every file in ./events is an event. Story events play in filename order.
const modules = import.meta.glob<GameEvent>('./events/*.ts', { eager: true, import: 'default' })

export const events: GameEvent[] = Object.keys(modules).sort().map((path) => modules[path])

export { facts } from './facts'
export { teammates, roleCast } from './team'
export { eventSchema, choiceSchema, effectSchema, conditionSchema } from './schema'
