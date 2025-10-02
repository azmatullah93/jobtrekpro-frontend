import { UploadModelSchema } from '@/features/upload'
import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'
import { ChatGroupParticipantModelSchema } from './chat-participant.schema'
import { SystemMessageMetaSchema } from './system-message.schema'

export const ChatMessageTypeSchema = z.enum(['Text', 'Image', 'Video', 'Audio', 'File', 'Location', 'Link', 'System'])

export const ChatMessageSchema = z.object({
    content: z.string().optional(),
    type: ChatMessageTypeSchema
})

export const ChatMessageBaseModelSchema = ModelSchema.extend(ChatMessageSchema.shape)
    .omit({
        type: true
    })
    .extend({
        participant: ChatGroupParticipantModelSchema,
        files: z.array(UploadModelSchema)
    })

export const ChatMessageSystemModelSchema = ModelSchema.extend(ChatMessageBaseModelSchema.shape).extend({
    type: z.literal('System'),
    metadata: z.object()
})

export const ChatMessageUserModelSchema = ModelSchema.extend(ChatMessageBaseModelSchema.shape).extend({
    type: ChatMessageTypeSchema.exclude(['System']),
    meta: SystemMessageMetaSchema
})

export const ChatMessageModelSchema = z.discriminatedUnion('type', [
    ChatMessageSystemModelSchema,
    ChatMessageUserModelSchema
])

export type ChatMessage = z.infer<typeof ChatMessageSchema>
export type ChatMessageModel = z.infer<typeof ChatMessageModelSchema>
export type ChatMessageType = z.infer<typeof ChatMessageTypeSchema>
