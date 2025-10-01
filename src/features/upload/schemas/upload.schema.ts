import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'

export const UploadSchema = z.object({
    file: z.file().max(10 * 1024 * 1024),
    phase: z.enum(['on_my_way', 'job_started', 'job_finished']).optional()
})

export const UploadModelSchema = ModelSchema.extend({
    name: z.string().max(255),
    url: z.url().max(255),
    size: z.number(),
    phase: z.enum(['on_my_way', 'job_started', 'job_finished']).optional()
})

export type Upload = z.infer<typeof UploadSchema>
export type UploadModel = z.infer<typeof UploadModelSchema>
