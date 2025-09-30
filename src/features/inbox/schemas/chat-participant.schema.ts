import { ClientModelSchema } from '@/features/client/schemas'
import { ProfileModelSchema } from '@/features/user/profile.schema'
import { UserModelSchema } from '@/features/user/user.schema'
import z from 'zod'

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

export type ChatGroupUserParticipantModel = z.infer<typeof ChatGroupUserParticipantModelSchema>
export type ChatGroupClientParticipantModel = z.infer<typeof ChatGroupClientParticipantModelSchema>
