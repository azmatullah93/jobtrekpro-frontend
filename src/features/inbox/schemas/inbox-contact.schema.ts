import { UserModelSchema, UserRole } from '@/features/user/user.schema'
import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'

export const InboxBaseContactSchema = z.object({
    id: ModelSchema.shape.id,
    name: z.string(),
    avatar: z.url().nullish(),
    role: UserRole.and(z.literal('client'))
})

export const InboxAdminContactSchema = InboxBaseContactSchema.omit({ role: true }).extend({
    userId: UserModelSchema.shape.id,
    role: z.literal('owner')
})

export const InboxVAContactSchema = InboxBaseContactSchema.omit({ role: true }).extend({
    userId: UserModelSchema.shape.id,
    role: z.literal('va_admin')
})

export const InboxContractorContactSchema = InboxBaseContactSchema.omit({ role: true }).extend({
    userId: UserModelSchema.shape.id,
    role: z.literal('contractor')
})

export const InboxClientContactSchema = InboxBaseContactSchema.omit({ role: true }).extend({
    role: z.literal('client')
})

export const InboxContactSchema = z.discriminatedUnion('role', [
    InboxAdminContactSchema,
    InboxVAContactSchema,
    InboxContractorContactSchema,
    InboxClientContactSchema
])

export type InboxContact = z.infer<typeof InboxContactSchema>
export type InboxAdminContact = z.infer<typeof InboxAdminContactSchema>
export type InboxVAContact = z.infer<typeof InboxVAContactSchema>
export type InboxContractorContact = z.infer<typeof InboxContractorContactSchema>
export type InboxClientContact = z.infer<typeof InboxClientContactSchema>
