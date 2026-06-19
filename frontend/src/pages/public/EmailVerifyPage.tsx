import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmailVerificationStatus } from '@/components/common/Auth/ForgotPassword'
import { authService } from '@/services/authService'

export default function EmailVerifyPage() {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>('pending')
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) { setStatus('error'); return }
    authService
      .verifyEmail({ token })
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <EmailVerificationStatus status={status} />
    </div>
  )
}