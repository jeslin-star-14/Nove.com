import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdArrowBack, MdMarkEmailRead, MdCheckCircle } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import {
  forgotPasswordSchema, resetPasswordSchema,
  type ForgotPasswordFormData, type ResetPasswordFormData,
} from '@/lib/validationSchemas'
import { APP_NAME } from '@/lib/constants'

// ─── Step 1: Request reset link ──────────────────────────────────────────────
export function ForgotPasswordForm() {
  const { forgotPassword, isSendingReset } = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const [sentEmail, setSentEmail] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPassword(data, { onSuccess: () => { setSubmitted(true); setSentEmail(data.email) } } as any)
  }

  if (submitted) {
    return (
      <div className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-2xl bg-success-50 flex items-center justify-center mx-auto mb-5">
          <MdMarkEmailRead size={28} className="text-success-600" />
        </div>
        <h1 className="text-xl font-bold text-secondary-900">Check your email</h1>
        <p className="text-sm text-secondary-500 mt-2">
          We've sent a password reset link to <strong className="text-secondary-700">{sentEmail}</strong>.
          The link will expire in 30 minutes.
        </p>
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium mt-6">
          <MdArrowBack size={16} /> Back to Login
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-secondary-500 hover:text-secondary-700 mb-6">
        <MdArrowBack size={16} /> Back
      </Link>

      <div className="mb-8">
        <h1 className="text-xl font-bold text-secondary-900">Forgot your password?</h1>
        <p className="text-sm text-secondary-500 mt-1">
          Enter your email and we'll send you a link to reset it.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email Address" type="email" required placeholder="you@example.com"
          leftIcon={<MdEmail size={18} />}
          {...register('email')} error={errors.email?.message}
        />
        <Button type="submit" fullWidth size="lg" loading={isSendingReset}>
          Send Reset Link
        </Button>
      </form>
    </div>
  )
}

// ─── Step 2: Set new password (token from query param) ──────────────────────
export function ResetPasswordForm() {
  const { resetPassword, isResettingPassword } = useAuth()
  const [searchParams]    = useSearchParams()
  const navigate          = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm,  setShowConfirm]  = useState(false)
  const token = searchParams.get('token') ?? ''

  const { register, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  })

  if (!token) {
    return (
      <div className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-2xl bg-danger-50 flex items-center justify-center mx-auto mb-5">
          <MdLock size={28} className="text-danger-500" />
        </div>
        <h1 className="text-xl font-bold text-secondary-900">Invalid or expired link</h1>
        <p className="text-sm text-secondary-500 mt-2">This password reset link is invalid. Please request a new one.</p>
        <Link to="/forgot-password" className="inline-block mt-6">
          <Button size="sm">Request New Link</Button>
        </Link>
      </div>
    )
  }

  const onSubmit = (data: ResetPasswordFormData) => resetPassword({ ...data, token })

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-secondary-900">Set a new password</h1>
        <p className="text-sm text-secondary-500 mt-1">Choose a strong password you haven't used before.</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="New Password" type={showPassword ? 'text' : 'password'} required placeholder="••••••••"
          leftIcon={<MdLock size={18} />}
          rightIcon={
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="pointer-events-auto">
              {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
            </button>
          }
          {...register('password')} error={errors.password?.message}
        />
        <Input
          label="Confirm New Password" type={showConfirm ? 'text' : 'password'} required placeholder="••••••••"
          leftIcon={<MdLock size={18} />}
          rightIcon={
            <button type="button" onClick={() => setShowConfirm((s) => !s)} className="pointer-events-auto">
              {showConfirm ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
            </button>
          }
          {...register('confirmPassword')} error={errors.confirmPassword?.message}
        />
        <Button type="submit" fullWidth size="lg" loading={isResettingPassword}>
          Reset Password
        </Button>
      </form>
    </div>
  )
}

// ─── Email verification confirmation screen ──────────────────────────────────
export function EmailVerificationStatus({ status }: { status: 'pending' | 'success' | 'error' }) {
  if (status === 'success') {
    return (
      <div className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-2xl bg-success-50 flex items-center justify-center mx-auto mb-5">
          <MdCheckCircle size={28} className="text-success-600" />
        </div>
        <h1 className="text-xl font-bold text-secondary-900">Email verified!</h1>
        <p className="text-sm text-secondary-500 mt-2">Your email has been successfully verified. You can now log in.</p>
        <Link to="/login" className="inline-block mt-6"><Button size="sm">Go to Login</Button></Link>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-2xl bg-danger-50 flex items-center justify-center mx-auto mb-5">
          <MdLock size={28} className="text-danger-500" />
        </div>
        <h1 className="text-xl font-bold text-secondary-900">Verification failed</h1>
        <p className="text-sm text-secondary-500 mt-2">This verification link is invalid or has expired.</p>
        <Link to="/login" className="inline-block mt-6"><Button size="sm" variant="outline">Back to Login</Button></Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md text-center">
      <div className="w-10 h-10 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-sm text-secondary-500">Verifying your email…</p>
    </div>
  )
}