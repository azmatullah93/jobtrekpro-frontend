import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'

export const PriceBookSchema = z.object({
  name: z.string().min(1, { message: 'Price book name is required' }),
  image: z.string().nullable(),
  description: z.string().nullable()
})

export const PriceBookItemSchema = z.object({
  name: z.string().min(1, { message: 'Price book item name is required' }),
  image: z.string().nullable(),
  description: z.string().nullable(),
  duration: z.number().min(1, { message: 'Duration is required' }),
  base_price: z.number().min(1, { message: 'Base price is required' }),
  materials_cost: z.number().min(1, { message: 'Materials cost is required' }),
  markup: z.number().min(1, { message: 'Markup is required' }).max(100, { message: 'Markup must be less than 100%' }),
  keywords: z.array(z.string())
})

export const PriceBookModelSchema = ModelSchema.extend(PriceBookSchema.shape)
export const PriceBookItemModelSchema = ModelSchema.extend(PriceBookItemSchema.shape)

export type PriceBook = z.infer<typeof PriceBookSchema>
export type PriceBookItem = z.infer<typeof PriceBookItemSchema>
export type PriceBookModel = z.infer<typeof PriceBookModelSchema>
export type PriceBookItemModel = z.infer<typeof PriceBookItemModelSchema>
