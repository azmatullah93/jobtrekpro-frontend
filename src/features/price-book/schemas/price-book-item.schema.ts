import { ModelSchema } from '@/lib/schemas'
import { z } from 'zod'
import { UploadModelSchema } from '../../upload'

export const PriceBookItemSchema = z.object({
  name: z.string().min(3).max(255),
  description: z.string().max(65535).nullish(),
  duration: z.coerce.number().min(1).max(100),
  image: UploadModelSchema.shape.id.nullish(),
  basePrice: z.coerce.number().min(0).max(999_999_999.99),
  materialsCost: z.coerce.number().min(0).max(999_999_999.99),
  markup: z.coerce.number().min(0).max(100),
  keywords: z.string().min(3)
})

// Response schema (remove foreign keys and sensitive fields)
export const PriceBookItemModelSchema = PriceBookItemSchema.pick({
  name: true,
  description: true,
  duration: true,
  basePrice: true,
  materialsCost: true,
  markup: true
})
  .extend(ModelSchema.shape)
  .extend({ image: UploadModelSchema.nullish() })
  .extend({ keywords: z.array(z.string().min(1).max(50)).min(1).max(10) })

export type PriceBookItem = z.infer<typeof PriceBookItemSchema>
export type PriceBookItemModel = z.infer<typeof PriceBookItemModelSchema>
