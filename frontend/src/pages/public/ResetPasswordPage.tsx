import React from 'react'
import { AuthLayout } from '@/components/layout/Public/AuthLayout'
import { ResetPasswordForm } from '@/components/common/Auth/ForgotPassword'

/**
 * Reset-password route — second step of the password-reset flow.
 * Reads the reset token from the URL query string (?token=...) inside
 * ResetPasswordForm and lets the user set a new password, or shows an
 * "invalid/expired link" state if the token is missing.
 */
export default function ResetPasswordPage() {
  return (
    <AuthLayout backTo="/login" backLabel="Back to login">
      <ResetPasswordForm />
    </AuthLayout>
  )
}