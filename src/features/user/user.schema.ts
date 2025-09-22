import { ModelSchema, TimestampSchema } from '@/lib/schemas'
import { z } from 'zod'

export const UserRole = z.enum(['owner', 'va_admin', 'contractor'])

export const UserSchema = z.object({
  email: z.string().min(6).max(255),
  emailVerified: z.boolean(),
  isActive: z.boolean(),
  lastSignInAt: TimestampSchema.nullable(),
  metadata: z.object()
})

export const UserModelSchema = ModelSchema.extend(UserSchema.shape)

export type User = z.infer<typeof UserSchema>
export type UserRole = z.infer<typeof UserRole>
export type UserModel = z.infer<typeof UserModelSchema>
