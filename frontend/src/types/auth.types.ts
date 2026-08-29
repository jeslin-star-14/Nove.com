export type UserRole = 'ADMIN' | 'SELLER' | 'CUSTOMER'
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED' | 'SUSPENDED' | 'PENDING_VERIFICATION'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  role: UserRole
  status: UserStatus
  profilePictureUrl?: string
  emailVerified: boolean
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

export interface AuthResponse {
  userId: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  accessToken: string
  refreshToken?: string
  expiresIn: number
  tokenType: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  password: string
  confirmPassword: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface EmailVerifyRequest {
  token: string
}