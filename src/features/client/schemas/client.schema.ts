import { UserSchema } from '@/features/user/user.schema'
import { ModelSchema } from '@/lib/schemas'
import z from 'zod'

export const ClientSchema = z.object({
    name: z.string(),
    email: z.email().nullable(),
    phone: z.string().nullable(),
    address: z.string().nullable(),
    notes: z.string().nullable(),
    tags: z.array(z.string())
})

export const ClientModelSchema = ModelSchema.extend(ClientSchema.shape).extend({
    user: UserSchema.optional()
})
