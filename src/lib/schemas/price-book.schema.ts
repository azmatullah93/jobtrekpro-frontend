import { z } from 'zod'
import { ModelSchema } from './model.schema'

export const PriceBookSchema = z.object({
  name: z.string(),
  image: z.string().nullable(),
  description: z.string().nullable()
})

export const PriceBookModelSchema = ModelSchema.extend(PriceBookSchema.shape)

export type PriceBook = z.infer<typeof PriceBookSchema>
export type PriceBookModel = z.infer<typeof PriceBookModelSchema>
