import { UserModelSchema, UserRole } from '@/features/user/user.schema'
import z from 'zod'

export const DirectoryUserSchema = z.object({
    id: z.string(),
    name: z.string(),
    avatar: z.string().nullish(),
    role: UserRole
})

const AdminUserSchema = DirectoryUserSchema.extend({ userId: UserModelSchema.shape.id, role: z.literal('owner') })
const VAUserSchema = DirectoryUserSchema.extend({ userId: UserModelSchema.shape.id, role: z.literal('va_admin') })
const ContractorUserSchema = DirectoryUserSchema.extend({
    userId: UserModelSchema.shape.id,
    role: z.literal('contractor')
})
const ClientUserSchema = DirectoryUserSchema.extend({
    role: z.literal('client')
})

export const BusinessDirectorySchema = z.object({
    admin: AdminUserSchema,
    vas: z.array(VAUserSchema),
    contractors: z.array(ContractorUserSchema),
    clients: z.array(ClientUserSchema)
})

export const MixedBusinessDirectorySchema = z.discriminatedUnion('role', [
    AdminUserSchema,
    VAUserSchema,
    ContractorUserSchema,
    ClientUserSchema
])

export type DirectoryUser = z.infer<typeof DirectoryUserSchema>
export type AdminUser = z.infer<typeof AdminUserSchema>
export type VAUser = z.infer<typeof VAUserSchema>
export type ContractorUser = z.infer<typeof ContractorUserSchema>
export type ClientUser = z.infer<typeof ClientUserSchema>
export type BusinessDirectory = z.infer<typeof BusinessDirectorySchema>
export type MixedBusinessDirectory = z.infer<typeof MixedBusinessDirectorySchema>
