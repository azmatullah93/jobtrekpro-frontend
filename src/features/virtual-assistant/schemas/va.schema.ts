import { UserModelSchema } from '@/features/user/user.schema'
import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'

export const vaSchema = z.object({
  createdBy: UserModelSchema.shape.id,
  userId: UserModelSchema.shape.id,
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  mobileNumber: z.string().nullish(),
  status: z.string()
})

export const vaModelSchema = ModelSchema.extend(vaSchema.shape).extend({
  createdByUser: UserModelSchema.nullish(),
  user: UserModelSchema.nullish()
})

export type Va = z.infer<typeof vaSchema>
export type VaModel = z.infer<typeof vaModelSchema>
