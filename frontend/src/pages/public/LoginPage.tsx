import React from 'react'
import { AuthLayout } from '@/components/layout/Public/AuthLayout'
import { LoginForm } from '@/components/common/Auth/LoginForm'

/**
 * Login route — wraps LoginForm in the shared split-screen AuthLayout
 * for a consistent, on-brand authentication experience.
 */
export default function LoginPage() {
  return (
    <AuthLayout backTo="/" backLabel="Back to shopping">
      <LoginForm />
    </AuthLayout>
  )
}