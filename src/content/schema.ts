import { z } from 'zod'

const limit = { above: z.number().int().optional(), below: z.number().int().optional() }

const conditionFields = z.object({
  month: z.array(z.number().int().min(1).max(6)).min(1).max(2).optional(),
  facts: z.array(z.string().min(1)).optional(),
  notFacts: z.array(z.string().min(1)).optional(),
  /** At least one of these. */
  anyFacts: z.array(z.string().min(1)).min(1).optional(),
  value: z.object({ name: z.enum(['budget', 'publicTrust', 'stress']), ...limit }).optional(),
  people: z.array(z.object({
    who: z.string().min(1),
    stat: z.enum(['trust', 'strain', 'response', 'outreach', 'analysis']),
    ...limit,
  })).min(1).optional(),
  sectors: z.array(z.object({ sector: z.string().min(1), ...limit })).min(1).optional(),
  /** At least one of these. */
  anySectors: z.array(z.object({ sector: z.string().min(1), ...limit })).min(1).optional(),
})

export const conditionSchema = conditionFields.refine(
  (condition) => Object.values(condition).some((field) => field !== undefined),
  { message: 'A condition must contain at least one condition field' },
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
  conditionedEffect.extend({ type: z.literal('security'), sector: z.string().min(1), amount: z.number().int() }),
  conditionedEffect.extend({ type: z.literal('reveal'), sector: z.string().min(1) }),
  conditionedEffect.extend({ type: z.literal('trust'), who: z.string().min(1), size: effectSizeSchema }),
  conditionedEffect.extend({ type: z.literal('strain'), who: z.string().min(1), size: effectSizeSchema }),
  conditionedEffect.extend({ type: z.literal('skill'), who: z.string().min(1), skill: z.enum(['response', 'outreach', 'analysis']), amount: z.number().int().min(-5).max(5) }),
  conditionedEffect.extend({ type: z.literal('busy'), who: z.string().min(1) }),
  conditionedEffect.extend({ type: z.literal('remember'), fact: z.string().min(1) }),
  conditionedEffect.extend({ type: z.literal('forget'), fact: z.string().min(1) }),
  conditionedEffect.extend({ type: z.literal('schedule'), fact: z.string().min(1), months: z.number().int().min(1) }),
  conditionedEffect.extend({ type: z.literal('end'), result: z.enum(['resignation', 'probation', 'none']) }),
])

export const variantSchema = z.object({
  if: conditionSchema,
  title: z.string().min(1).optional(),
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
  handledBy: z.string().min(1).optional(),
  variants: z.array(choiceVariantSchema).optional(),
  effects: z.array(effectSchema).min(1),
})

export const eventSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['draft', 'final']),
  kind: z.enum(['story', 'pool', 'conversation']),
  title: z.string().min(1),
  when: conditionFields.extend({
    month: z.array(z.number().int().min(1).max(6)).min(1).max(2),
  }),
  cast: z.record(z.string(), roleSchema).default({}),
  with: z.string().min(1).optional(),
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
export type GameCondition = z.infer<typeof conditionSchema>
