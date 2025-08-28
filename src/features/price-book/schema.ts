import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'

export const PriceBookSchema = z.object({
  name: z.string(),
  image: z.string().nullable(),
  description: z.string().nullable()
})

export const PriceBookItemSchema = z.object({
  name: z.string(),
  image: z.string().nullable(),
  description: z.string().nullable(),
  duration: z.number().nullable(),
  base_price: z.number().nullable(),
  materials_cost: z.number().nullable(),
  markup: z.number().nullable(),
  keywords: z.array(z.string()).nullable()
})

export const PriceBookModelSchema = ModelSchema.extend(PriceBookSchema.shape)
export const PriceBookItemModelSchema = ModelSchema.extend(PriceBookItemSchema.shape)

export type PriceBook = z.infer<typeof PriceBookSchema>
export type PriceBookItem = z.infer<typeof PriceBookItemSchema>
export type PriceBookModel = z.infer<typeof PriceBookModelSchema>
export type PriceBookItemModel = z.infer<typeof PriceBookItemModelSchema>
