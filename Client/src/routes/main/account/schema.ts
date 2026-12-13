import { z } from 'zod'

export const profileFormSchema = z.object({
  fullname: z.string().trim().min(2, { message: 'Full name must be at least 2 characters long' }),
  phone: z.string().trim().min(7, { message: 'Enter a valid phone number' }),
  city: z.string().trim().optional(),
})

export type ProfileFormSchemaType = z.infer<typeof profileFormSchema>
