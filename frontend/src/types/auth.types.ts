export type UserRole = 'ROLE_SUPER_ADMIN' | 'ROLE_SELLER' | 'ROLE_CUSTOMER'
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
  user: AuthUser
  tokens: AuthTokens
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  mobileNumber: string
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