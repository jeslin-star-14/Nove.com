import apiClient from '@/lib/axios'
import type { ApiResponse } from '@/types/api.types'
import type {
  AuthResponse, LoginRequest, RegisterRequest,
  ForgotPasswordRequest, ResetPasswordRequest,
  ChangePasswordRequest, RefreshTokenRequest, EmailVerifyRequest, AuthUser,
} from '@/types/auth.types'

const BASE = '/auth'

export const authService = {
  login: (data: LoginRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>(`${BASE}/login`, data),

  register: (data: RegisterRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>(`${BASE}/register`, data),

  logout: (refreshToken: string) =>
    apiClient.post<ApiResponse>(`${BASE}/logout`, { refreshToken }),

  refreshToken: (data: RefreshTokenRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>(`${BASE}/refresh`, data),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient.post<ApiResponse>(`${BASE}/forgot-password`, data),

  resetPassword: (data: ResetPasswordRequest & { token: string }) =>
    apiClient.post<ApiResponse>(`${BASE}/reset-password`, data),

  changePassword: (data: ChangePasswordRequest) =>
    apiClient.post<ApiResponse>(`${BASE}/change-password`, data),

  verifyEmail: (data: EmailVerifyRequest) =>
    apiClient.post<ApiResponse>(`${BASE}/verify-email`, data),

  resendVerification: (email: string) =>
    apiClient.post<ApiResponse>(`${BASE}/resend-verification`, { email }),

  getMe: () =>
    apiClient.get<ApiResponse<AuthUser>>(`${BASE}/me`),
}