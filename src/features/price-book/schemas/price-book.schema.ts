import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'
import { UploadModelSchema } from '../../upload'

export const PriceBookSchema = z.object({
  name: z.string().min(3).max(255),
  image: UploadModelSchema.shape.id.nullable()
})

// Prisma schema (add id and timestamps)
export const PriceBookModelSchema = PriceBookSchema.pick({ name: true }).extend(ModelSchema.shape).extend({
  image: UploadModelSchema.nullish()
})

export type PriceBook = z.infer<typeof PriceBookSchema>
export type PriceBookModel = z.infer<typeof PriceBookModelSchema>
