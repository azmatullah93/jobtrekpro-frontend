import { z } from 'zod'
import { datetimeFormats } from '../rules'

export const TimestampSchema = z.string().refine((val) => datetimeFormats.some((r) => r.test(val)))

export const IdSchema = z.uuid()

export const ModelSchema = z.object({
    id: IdSchema,
    created_at: TimestampSchema,
    updated_at: TimestampSchema,
    createdAt: TimestampSchema,
    updatedAt: TimestampSchema
})

// export const DeletableModelSchema = ModelSchema.extend({
//   deleted_at: z
//     .string()
//     .refine((val) => datetimeFormats.some((r) => r.test(val)))
//     .nullable()
// })

export type Model = z.infer<typeof ModelSchema>
export type Id = z.infer<typeof IdSchema>
export type Timestamp = z.infer<typeof TimestampSchema>
// export type DeletableModel = z.infer<typeof DeletableModelSchema>
