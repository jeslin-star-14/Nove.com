import { z } from 'zod'

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

const passwordSchema = z
  .string()
  .min(8, 'Minimum 8 characters')
  .regex(/[A-Z]/, 'Must contain an uppercase letter')
  .regex(/[a-z]/, 'Must contain a lowercase letter')
  .regex(/[0-9]/, 'Must contain a number')
  .regex(/[^A-Za-z0-9]/, 'Must contain a special character')

export const registerSchema = z
  .object({
    firstName: z.string().min(2, 'First name must be at least 2 characters').max(100),
    lastName: z.string().min(2, 'Last name must be at least 2 characters').max(100),
    email: z.string().email('Enter a valid email'),
    phone: z.string().regex(/^[+]?[0-9]{10,15}$/, 'Enter a valid phone number (10-15 digits)'),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email'),
})

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

// ─── Seller Registration ──────────────────────────────────────────────────────
export const sellerRegisterSchema = z
  .object({
    fullName: z.string().min(2).max(100),
    email: z.string().email(),
    mobileNumber: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
    password: passwordSchema,
    confirmPassword: z.string(),
    shopName: z.string().min(2, 'Shop name is required').max(100),
    businessAddress: z.string().min(10, 'Full address is required').max(500),
    businessCity: z.string().min(2, 'City is required'),
    businessState: z.string().min(2, 'State is required'),
    businessPincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
    businessType: z.enum([
      'SOLE_PROPRIETORSHIP', 'PARTNERSHIP', 'PRIVATE_LIMITED_COMPANY',
      'PUBLIC_LIMITED_COMPANY', 'LLP', 'ONE_PERSON_COMPANY', 'OTHERS',
    ]),
    gstNumber: z
      .string()
      .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST number')
      .optional()
      .or(z.literal('')),
    panNumber: z
      .string()
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number')
      .optional()
      .or(z.literal('')),
    businessRegistrationNumber: z.string().optional(),
    bankAccountHolderName: z.string().min(2, 'Account holder name is required'),
    bankAccountNumber: z.string().min(9).max(18, 'Enter a valid account number'),
    bankIfscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code'),
    bankName: z.string().min(2, 'Bank name is required'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

// ─── Product ──────────────────────────────────────────────────────────────────
export const productSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(20, 'Description must be at least 20 characters').max(5000),
  brand: z.string().min(1, 'Brand is required').max(100),
  sku: z.string().min(2, 'SKU is required').max(50),
  price: z.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be positive'),
  discountedPrice: z
    .number()
    .positive()
    .optional()
    .nullable(),
  stock: z.number({ invalid_type_error: 'Stock must be a number' }).int().min(0),
  categoryId: z.union([z.string(), z.number()]).refine((val) => val !== '' && val !== null, {
    message: 'Category is required',
  }),
  subCategoryId: z.union([z.string(), z.number()]).optional(),
  deliveryCharge: z.number().min(0).optional(),
  estimatedDeliveryDays: z.number().int().min(1).max(30).optional(),
})

// ─── Address ──────────────────────────────────────────────────────────────────
export const addressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(100),
  mobileNumber: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  addressLine1: z.string().min(5, 'Address line 1 is required').max(200),
  addressLine2: z.string().max(200).optional(),
  city: z.string().min(2, 'City is required').max(100),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  country: z.string().default('India'),
  addressType: z.enum(['HOME', 'WORK', 'OTHER']),
  isDefault: z.boolean().optional(),
})

// ─── Review ───────────────────────────────────────────────────────────────────
export const reviewSchema = z.object({
  rating: z.number().min(1, 'Rating is required').max(5),
  title: z.string().max(100).optional(),
  comment: z.string().min(10, 'Review must be at least 10 characters').max(2000),
})

// ─── Profile ──────────────────────────────────────────────────────────────────
export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(100),
  mobileNumber: z.string().regex(/^[6-9]\d{9}$/).optional().or(z.literal('')),
})

// ─── Category ─────────────────────────────────────────────────────────────────
export const categorySchema = z.object({
  name: z.string().min(2, 'Category name is required').max(100),
  description: z.string().max(500).optional(),
  displayOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().default(true),
})

// ─── Subscription Plan ────────────────────────────────────────────────────────
export const subscriptionPlanSchema = z.object({
  name: z.string().min(2, 'Plan name is required').max(100),
  description: z.string().max(500).optional(),
  monthlyPrice: z.number().positive('Price must be positive'),
  features: z.array(z.string()).min(1, 'Add at least one feature'),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type SellerRegisterFormData = z.infer<typeof sellerRegisterSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>
export type ProductFormData = z.infer<typeof productSchema>
export type AddressFormData = z.infer<typeof addressSchema>
export type ReviewFormData = z.infer<typeof reviewSchema>
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>
export type CategoryFormData = z.infer<typeof categorySchema>
export type SubscriptionPlanFormData = z.infer<typeof subscriptionPlanSchema>