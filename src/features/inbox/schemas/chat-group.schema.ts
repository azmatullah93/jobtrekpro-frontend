import { ClientModelSchema } from '@/features/client/schemas'
import { ProfileModelSchema } from '@/features/user/profile.schema'
import { UserModelSchema, UserRole } from '@/features/user/user.schema'
import { ModelSchema, TimestampSchema } from '@/lib/schemas'
import z from 'zod'
import { ChatMessageModelSchema } from '.'

export const ChatGroupParticipantSchema = z.object({
    participantType: z.enum(['user', 'client']),
    participantId: z.string(),
    role: z.enum(['admin', 'member'])
})

const ChatGroupUserParticipantModelSchema = ChatGroupParticipantSchema.omit({ participantType: true }).extend({
    participantType: z.literal('user'),
    user: UserModelSchema.extend({
        profile: ProfileModelSchema
    })
})

const ChatGroupClientParticipantModelSchema = ChatGroupParticipantSchema.omit({ participantType: true }).extend({
    participantType: z.literal('client'),
    client: ClientModelSchema
})

export const ChatGroupParticipantModelSchema = z.discriminatedUnion('participantType', [
    ChatGroupUserParticipantModelSchema,
    ChatGroupClientParticipantModelSchema
])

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

// export const IndividualChatGroupSchema = ChatGroupSchema.extend({
//   type: z.literal('Individual')
// })

// export const GroupChatGroupSchema = ChatGroupSchema.extend({
//   name: z.string().max(255),
//   type: z.literal('Group'),
//   description: z.string().max(65535).nullish()
// })

// z.discriminatedUnion('type', [IndividualChatGroupSchema, GroupChatGroupSchema])

export const ChatGroupContactSchema = z.object({
    id: z.string(),
    name: z.string(),
    role: UserRole.and(z.literal('client'))
})

export type ChatGroup = z.infer<typeof ChatGroupSchema>
// export type IndividualChatGroup = z.infer<typeof IndividualChatGroupSchema>
// export type GroupChatGroup = z.infer<typeof GroupChatGroupSchema>
export type ChatGroupUserParticipantModel = z.infer<typeof ChatGroupUserParticipantModelSchema>
export type ChatGroupClientParticipantModel = z.infer<typeof ChatGroupClientParticipantModelSchema>
export type ChatGroupModel = z.infer<typeof ChatGroupModelSchema>
export type ChatGroupContact = z.infer<typeof ChatGroupContactSchema>

export const CreateChatGroupSchema = z.object({
    name: z.string().min(3).max(255),
    participants: z
        .array(ChatGroupContactSchema.pick({ id: true }).extend({ type: z.enum(['client', 'user']) }))
        .min(1)
        .max(30)
})

export type CreateChatGroup = z.infer<typeof CreateChatGroupSchema>
