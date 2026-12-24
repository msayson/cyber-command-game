import { z } from 'zod'

export interface GameCondition {
  month?: number[]
  facts?: string[]
  notFacts?: string[]
  value?: {
    name: 'budget' | 'publicTrust' | 'stress'
    above?: number
    below?: number
  }
  cooldown?: string
}

export const conditionSchema: z.ZodType<GameCondition> = z.lazy(() =>
  z.object({
    month: z.array(z.number().int().min(1).max(6)).min(1).max(2).optional(),
    facts: z.array(z.string().min(1)).optional(),
    notFacts: z.array(z.string().min(1)).optional(),
    value: z.object({
      name: z.enum(['budget', 'publicTrust', 'stress']),
      above: z.number().int().optional(),
      below: z.number().int().optional(),
    }).optional(),
    cooldown: z.string().min(1).optional(),
  }).refine(
    (condition) => Boolean(
      condition.month
      || condition.facts
      || condition.notFacts
      || condition.value
      || condition.cooldown,
    ),
    { message: 'A condition must contain at least one condition field' },
  ),
)

export const roleSchema = z.enum([
  'incidentLead',
  'partnerLead',
  'junior',
  'mostStrained',
  'leastTrusted',
  'weakestSector',
])

export const effectSizeSchema = z.enum([
  'small',
  'medium',
  'large',
  'severe',
  '-small',
  '-medium',
  '-large',
  '-severe',
])

const conditionedEffect = z.object({ if: conditionSchema.optional() })

export const effectSchema = z.discriminatedUnion('type', [
  conditionedEffect.extend({ type: z.literal('budget'), amount: z.number().int() }),
  conditionedEffect.extend({ type: z.literal('publicTrust'), size: effectSizeSchema }),
  conditionedEffect.extend({ type: z.literal('stress'), size: effectSizeSchema }),
  conditionedEffect.extend({ type: z.literal('security'), sector: z.enum(['hospitals', 'schools', 'agencies']), amount: z.number().int() }),
  conditionedEffect.extend({ type: z.literal('reveal'), sector: z.enum(['hospitals', 'schools', 'agencies']) }),
  conditionedEffect.extend({ type: z.literal('trust'), who: z.string().min(1), size: effectSizeSchema }),
  conditionedEffect.extend({ type: z.literal('strain'), who: z.string().min(1), size: effectSizeSchema }),
  conditionedEffect.extend({ type: z.literal('skill'), who: z.string().min(1), amount: z.number().int().min(-5).max(5) }),
  conditionedEffect.extend({ type: z.literal('busy'), who: z.string().min(1) }),
  conditionedEffect.extend({ type: z.literal('remember'), fact: z.string().min(1) }),
  conditionedEffect.extend({ type: z.literal('forget'), fact: z.string().min(1) }),
  conditionedEffect.extend({ type: z.literal('schedule'), fact: z.string().min(1), months: z.number().int().min(1) }),
  conditionedEffect.extend({ type: z.literal('end'), result: z.enum(['resignation', 'probation', 'none']) }),
])

export const variantSchema = z.object({
  if: conditionSchema,
  text: z.string().min(1),
})

export const choiceVariantSchema = z.object({
  if: conditionSchema,
  label: z.string().min(1).optional(),
  tradeoff: z.string().min(1).optional(),
  result: z.string().min(1).optional(),
  cause: z.string().min(1).optional(),
})

export const choiceSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  tradeoff: z.string().min(1),
  result: z.string().min(1),
  cause: z.string().min(1),
  cost: z.number().int().min(0).optional(),
  requires: conditionSchema.optional(),
  recommendedBy: z.string().min(1).optional(),
  variants: z.array(choiceVariantSchema).optional(),
  effects: z.array(effectSchema).min(1),
})

export const eventSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['draft', 'final']),
  kind: z.enum(['story', 'pool', 'conversation']),
  title: z.string().min(1),
  when: z.object({
    month: z.array(z.number().int().min(1).max(6)).min(1).max(2),
    facts: z.array(z.string().min(1)).optional(),
    notFacts: z.array(z.string().min(1)).optional(),
  }),
  cast: z.record(z.string(), roleSchema).default({}),
  text: z.string().min(1),
  variants: z.array(variantSchema).optional(),
  choices: z.array(choiceSchema).min(1),
  weight: z.number().int().min(1).optional(),
  cooldown: z.number().int().min(0).optional(),
  handler: z.enum(['resignation', 'finalReview']).optional(),
})

export type GameEvent = z.infer<typeof eventSchema>
export type GameEffect = z.infer<typeof effectSchema>
export type Choice = z.infer<typeof choiceSchema>
