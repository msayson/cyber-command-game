import { z } from 'zod'

export const eventChoiceSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  tradeoff: z.string().min(1),
})

export const eventSchema = z.object({
  id: z.string().min(1),
  month: z.number().int().min(1).max(6),
  title: z.string().min(1),
  prompt: z.string().min(1),
  status: z.enum(['draft', 'final']).optional(),
  choices: z.array(eventChoiceSchema).min(1),
})

export type GameEvent = z.infer<typeof eventSchema>
