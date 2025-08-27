import { z } from 'zod'
import { ModelSchema } from './model.schema'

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

export const PriceBookItemModelSchema = ModelSchema.extend(PriceBookItemSchema.shape)

export type PriceBookItem = z.infer<typeof PriceBookItemSchema>
export type PriceBookItemModel = z.infer<typeof PriceBookItemModelSchema>
