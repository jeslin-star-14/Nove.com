import React from 'react'
import { AuthLayout } from '@/components/layout/Public/AuthLayout'
import { ForgotPasswordForm } from '@/components/common/Auth/ForgotPassword'

/**
 * Forgot-password route — first step of the password-reset flow.
 * Collects the user's email and triggers a reset link, then shows
 * a "check your email" confirmation state (handled inside the form).
 */
export default function ForgotPasswordPage() {
  return (
    <AuthLayout backTo="/login" backLabel="Back to login">
      <ForgotPasswordForm />
    </AuthLayout>
  )
}