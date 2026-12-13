import { z } from 'zod'

// Mirrors server/src/lib/schemaValidation.ts. Client adds confirm-password
// checks (UX only — the server never sees confirmPassword); everything
// else matches the server's field names and constraints 1:1 so requests
// go through validateFormData without needing a transform step.

const passwordField = z
  .string({ message: 'Complete this field to continue' })
  .min(8, { message: 'Password must be at least 8 characters long' })
  .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
  .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
  .regex(/[!@#$%^&*(),.?":{}|<>]/, { message: 'Password must contain at least one special character' })
  .regex(/\d/, { message: 'Password must contain at least one number' })

export const registerSchema = z
  .object({
    fullname: z.string({ message: 'Complete this field to continue' }).min(2, { message: 'Full name must be at least 2 characters long' }),
    email: z.email({ message: 'Enter a valid email address' }),
    phone: z.string({ message: 'Complete this field to continue' }).min(7, { message: 'Enter a valid phone number' }),
    password: passwordField,
    confirmPassword: z.string({ message: 'Confirm your password' }),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

export type RegisterSchemaType = z.infer<typeof registerSchema>

// Organizer sign-up (per the Figma) drops the phone field the attendee
// form has — everything else is identical. Server accepts phone as
// optional for organizer registrations to match (see register() in
// auth.controller.ts).
export const organizerRegisterSchema = z
  .object({
    fullname: z.string({ message: 'Complete this field to continue' }).min(2, { message: 'Full name must be at least 2 characters long' }),
    email: z.email({ message: 'Enter a valid email address' }),
    password: passwordField,
    confirmPassword: z.string({ message: 'Confirm your password' }),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

export type OrganizerRegisterSchemaType = z.infer<typeof organizerRegisterSchema>

export const loginSchema = z.object({
  email: z.email({ message: 'Enter a valid email address' }),
  password: z.string({ message: 'Enter your password' }).min(1, { message: 'Password is required' }),
  rememberMe: z.boolean().optional(),
})

export type LoginSchemaType = z.infer<typeof loginSchema>

export const verifyEmailSchema = z.object({
  email: z.email({ message: 'Enter a valid email address' }),
  otp: z.string().length(6, { message: 'Enter the full 6-digit code' }),
})

export type VerifyEmailSchemaType = z.infer<typeof verifyEmailSchema>

export const forgotPasswordSchema = z.object({
  email: z.email({ message: 'Enter a valid email address' }),
})

export type ForgotPasswordSchemaType = z.infer<typeof forgotPasswordSchema>
