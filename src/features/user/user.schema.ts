import { ModelSchema, TimestampSchema } from '@/lib/schemas'
import { z } from 'zod'

export const UserSchema = z.object({
  email: z.string().min(6).max(255),
  emailVerified: z.boolean(),
  isActive: z.boolean(),
  lastSignInAt: TimestampSchema.nullable(),
  metadata: z.object()
})

export const UserModelSchema = ModelSchema.extend(UserSchema.shape)

export type User = z.infer<typeof UserSchema>
export type UserModel = z.infer<typeof UserModelSchema>
