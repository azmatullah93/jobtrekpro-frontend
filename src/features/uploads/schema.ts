import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'

export const UploadSchema = z.object({
  file: z.instanceof(File)
})

export const UploadModelSchema = ModelSchema.extend(UploadSchema.shape).extend({
  userId: z.uuid().nullable(),
  url: z.string(),
  path: z.string(),
  disk: z.string(),
  name: z.string(),
  mimetype: z.string(),
  size: z.number(),
  processed: z.boolean()
})

export type Upload = z.infer<typeof UploadSchema>
export type UploadModel = z.infer<typeof UploadModelSchema>
