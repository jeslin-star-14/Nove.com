import React from 'react'
import { AuthLayout } from '@/components/layout/Public/AuthLayout'
import { RegisterForm } from '@/components/common/Auth/RegisterForm'

/**
 * Customer registration route — wraps RegisterForm in the shared
 * split-screen AuthLayout for visual consistency with Login.
 */
export default function RegisterPage() {
  return (
    <AuthLayout backTo="/" backLabel="Back to shopping">
      <RegisterForm />
    </AuthLayout>
  )
}