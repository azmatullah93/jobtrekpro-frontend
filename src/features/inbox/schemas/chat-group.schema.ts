import { UserRole } from '@/features/user/user.schema'
import { ModelSchema, TimestampSchema } from '@/lib/schemas'
import z from 'zod'
import { ChatMessageModelSchema } from './chat-message.schema'
import { ChatGroupParticipantModelSchema } from './chat-participant.schema'

export const ChatGroupSchema = z.object({
    name: z.string().max(255),
    type: z.enum(['Individual', 'Group']),
    description: z.string().max(65535).nullish()
})

export const ChatGroupModelSchema = ModelSchema.extend(ChatGroupSchema.shape).extend({
    lastActivityAt: TimestampSchema,
    participants: z.array(ChatGroupParticipantModelSchema),
    messages: z.array(ChatMessageModelSchema).nullish()
})

export const ChatGroupContactSchema = z.object({
    id: z.string(),
    name: z.string(),
    role: UserRole.and(z.literal('client'))
})

export type ChatGroup = z.infer<typeof ChatGroupSchema>
// export type IndividualChatGroup = z.infer<typeof IndividualChatGroupSchema>
// export type GroupChatGroup = z.infer<typeof GroupChatGroupSchema>

export type ChatGroupModel = z.infer<typeof ChatGroupModelSchema>
export type ChatGroupContact = z.infer<typeof ChatGroupContactSchema>

export const CreateChatGroupSchema = z.object({
    name: z.string().min(3).max(255),
    participants: z
        .array(ChatGroupContactSchema.pick({ id: true }).extend({ type: z.enum(['client', 'user']) }))
        .min(1)
        .max(30)
})

export const UpdateChatGroupSchema = CreateChatGroupSchema.pick({ name: true, participants: true })

export type CreateChatGroup = z.infer<typeof CreateChatGroupSchema>
export type UpdateChatGroup = z.infer<typeof UpdateChatGroupSchema>
