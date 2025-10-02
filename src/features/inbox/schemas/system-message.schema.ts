import { IdSchema } from '@/lib/schemas'
import { z } from 'zod'

export const GroupMetaActorSchema = z.object({
    id: IdSchema,
    name: z.string()
})

export const GroupCreatedMetaSchema = z.object({
    type: z.literal('group_created'),
    actor: GroupMetaActorSchema
})

export const MemberAddedMetaSchema = z.object({
    type: z.literal('member_added'),
    actor: GroupMetaActorSchema,
    target: GroupMetaActorSchema
})

export const MemberRemovedMetaSchema = z.object({
    type: z.literal('member_removed'),
    actor: GroupMetaActorSchema,
    target: GroupMetaActorSchema
})

export const GroupUpdatedMetaSchema = z.object({
    type: z.literal('group_updated'),
    actor: GroupMetaActorSchema
})

export const SystemMessageMetaSchema = z.discriminatedUnion('type', [
    GroupCreatedMetaSchema,
    MemberAddedMetaSchema,
    MemberRemovedMetaSchema,
    GroupUpdatedMetaSchema
])

export type SystemMessageMetaType = SystemMessageMeta['type']
export type SystemMessageMeta = z.infer<typeof SystemMessageMetaSchema>

export type GroupMetaActor = z.infer<typeof GroupMetaActorSchema>
export type GroupCreatedMeta = z.infer<typeof GroupCreatedMetaSchema>
export type MemberAddedMeta = z.infer<typeof MemberAddedMetaSchema>
export type MemberRemovedMeta = z.infer<typeof MemberRemovedMetaSchema>
export type GroupUpdatedMeta = z.infer<typeof GroupUpdatedMetaSchema>
