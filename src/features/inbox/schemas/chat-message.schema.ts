import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'
import { ChatGroupParticipantModelSchema } from '.'

export const ChatMessageTypeSchema = z.enum(['Text', 'Image', 'Video', 'Audio', 'File', 'Location', 'Link', 'System'])

export const ChatMessageSchema = z.object({
  content: z.string().optional(),
  type: ChatMessageTypeSchema
})

export const ChatMessageModelSchema = ModelSchema.extend(ChatMessageSchema.shape).extend({
  participant: ChatGroupParticipantModelSchema
})

export type ChatMessage = z.infer<typeof ChatMessageSchema>
export type ChatMessageModel = z.infer<typeof ChatMessageModelSchema>
export type ChatMessageType = z.infer<typeof ChatMessageTypeSchema>
