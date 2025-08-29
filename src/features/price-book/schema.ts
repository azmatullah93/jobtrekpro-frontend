import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'
import { UploadModelSchema } from '../uploads/schema'

export const PriceBookSchema = z.object({
  name: z.string().min(1, { message: 'Price book name is required' }),
  imageId: z.uuid().nullable()
  // description: z.string().nullable().optional
})

export const PriceBookItemSchema = z.object({
  name: z.string().min(1, { message: 'Price book item name is required' }),
  imageId: z.uuid().nullable(),
  description: z.string().nullable(),
  duration: z.coerce.number().min(1, { message: 'Duration is required' }),
  basePrice: z.coerce.number().min(1, { message: 'Base price is required' }),
  materialsCost: z.coerce.number().min(1, { message: 'Materials cost is required' }),
  markup: z.coerce
    .number()
    .min(1, { message: 'Markup is required' })
    .max(100, { message: 'Markup must be less than 100%' }),
  keywords: z.string().min(1)
})

export const PriceBookModelSchema = ModelSchema.extend(PriceBookSchema.shape).extend({
  image: UploadModelSchema.nullable()
})

export const PriceBookItemModelSchema = ModelSchema.extend(PriceBookItemSchema.shape)
  .omit({ keywords: true, imageId: true })
  .extend({
    image: UploadModelSchema.nullable(),
    keywords: z.array(z.string())
  })

export type PriceBook = z.infer<typeof PriceBookSchema>
export type PriceBookItem = z.infer<typeof PriceBookItemSchema>
export type PriceBookModel = z.infer<typeof PriceBookModelSchema>
export type PriceBookItemModel = z.infer<typeof PriceBookItemModelSchema>
