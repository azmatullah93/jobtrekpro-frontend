import { ModelSchema } from '@/lib/schemas'
import z from 'zod'

export const ProfileSchema = z.object({
  firstName: z.string().nullish(),
  lastName: z.string().nullish(),
  fullName: z.string().nullish(),
  phone: z.string().nullish(),
  mobileNumber: z.string().nullish(),
  businessName: z.string().nullish(),
  companyName: z.string().nullish(),
  companySize: z.string().nullish(),
  industry: z.string().nullish(),
  website: z.string().nullish(),
  businessAddress: z.string().nullish(),
  businessEmail: z.string().nullish(),
  businessPhone: z.string().nullish(),
  businessWebsite: z.string().nullish(),
  businessDescription: z.string().nullish(),
  businessType: z.string().nullish(),
  licenseNumber: z.string().nullish(),
  taxId: z.string().nullish(),
  logoUrl: z.string().nullish()
})

export const ProfileModelSchema = ModelSchema.extend(ProfileSchema.shape).extend({
  role: z.enum(['owner', 'va_admin', 'contractor']).nullish()
})

export type Profile = z.infer<typeof ProfileSchema>
export type ProfileModel = z.infer<typeof ProfileModelSchema>
