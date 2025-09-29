import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'

export const UploadSchema = z.object({
    file: z.file().max(10 * 1024 * 1024)
})

export const UploadModelSchema = ModelSchema.extend({
    name: z.string().max(255),
    url: z.url().max(255),
    size: z.number()
})

export type Upload = z.infer<typeof UploadSchema>
export type UploadModel = z.infer<typeof UploadModelSchema>
