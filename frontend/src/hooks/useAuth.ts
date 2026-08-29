import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { ROLES } from '@/lib/constants'
import type { LoginRequest, RegisterRequest, ForgotPasswordRequest, ResetPasswordRequest, ChangePasswordRequest } from '@/types/auth.types'

export function useAuth() {
  const { user, isAuthenticated, setAuth, logout: storeLogout, updateUser } = useAuthStore()
  const clearCart = useCartStore((s) => s.clearCart)
  const navigate = useNavigate()
  const qc = useQueryClient()

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: ({ data }) => {
      const response = data.data
      const user = {
        id: response.userId,
        fullName: `${response.firstName} ${response.lastName}`.trim(),
        email: response.email,
        role: response.role,
        status: 'ACTIVE' as const,
        emailVerified: true,
      }
      setAuth(user, response.accessToken, response.refreshToken ?? '')
      toast.success(`Welcome back, ${response.firstName}!`)
      if (response.role === ROLES.ADMIN) navigate('/admin')
      else if (response.role === ROLES.SELLER) navigate('/seller')
      else navigate('/customer')
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Login failed. Please try again.')
    },
  })

  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: () => {
      toast.success('Account created! Please verify your email.')
      navigate('/login')
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Registration failed.')
    },
  })

  const logoutMutation = useMutation({
    mutationFn: () => {
      const refreshToken = useAuthStore.getState().refreshToken
      if (refreshToken) {
        return authService.logout(refreshToken)
      }
      return Promise.resolve()
    },
    onSettled: () => {
      storeLogout()
      clearCart()
      qc.clear()
      navigate('/login')
      toast.success('Logged out successfully.')
    },
  })

  const forgotPasswordMutation = useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authService.forgotPassword(data),
    onSuccess: () => {
      toast.success('Password reset link sent to your email.')
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Request failed.')
    },
  })

  const resetPasswordMutation = useMutation({
    mutationFn: (data: ResetPasswordRequest & { token: string }) =>
      authService.resetPassword(data),
    onSuccess: () => {
      toast.success('Password reset successfully. Please login.')
      navigate('/login')
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Reset failed.')
    },
  })

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordRequest) => authService.changePassword(data),
    onSuccess: () => toast.success('Password changed successfully.'),
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Change failed.')
    },
  })

  return {
    user,
    isAuthenticated,
    isAdmin: user?.role === ROLES.ADMIN,
    isSeller: user?.role === ROLES.SELLER,
    isCustomer: user?.role === ROLES.CUSTOMER,
    updateUser,
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    logout: logoutMutation.mutate,
    forgotPassword: forgotPasswordMutation.mutate,
    isSendingReset: forgotPasswordMutation.isPending,
    resetPassword: resetPasswordMutation.mutate,
    isResettingPassword: resetPasswordMutation.isPending,
    changePassword: changePasswordMutation.mutate,
    isChangingPassword: changePasswordMutation.isPending,
  }
}