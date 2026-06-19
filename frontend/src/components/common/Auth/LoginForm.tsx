import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { loginSchema, type LoginFormData } from '@/lib/validationSchemas'
import { APP_NAME } from '@/lib/constants'

export function LoginForm() {
  const { login, isLoggingIn } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const location = useLocation() as { state?: { from?: { pathname: string } } }

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginFormData) => login(data)

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">F</span>
          </div>
          <span className="font-display font-bold text-2xl text-secondary-900">{APP_NAME}</span>
        </div>
        <h1 className="text-xl font-bold text-secondary-900">Welcome back</h1>
        <p className="text-sm text-secondary-500 mt-1">Sign in to continue to your account</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="you@example.com"
          leftIcon={<MdEmail size={18} />}
          {...register('email')}
          error={errors.email?.message}
        />

        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="••••••••"
            leftIcon={<MdLock size={18} />}
            rightIcon={
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="pointer-events-auto">
                {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
              </button>
            }
            {...register('password')}
            error={errors.password?.message}
          />
          <div className="flex justify-end mt-1.5">
            <Link to="/forgot-password" className="text-xs text-primary-600 hover:text-primary-700 font-medium">
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" fullWidth size="lg" loading={isLoggingIn}>
          Sign In
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-secondary-200" /></div>
        <div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-secondary-400">OR</span></div>
      </div>

      <div className="space-y-3 text-center">
        <p className="text-sm text-secondary-600">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 hover:text-primary-700 font-semibold">Sign up</Link>
        </p>
        <p className="text-sm text-secondary-600">
          Want to sell on {APP_NAME}?{' '}
          <Link to="/seller/register" className="text-primary-600 hover:text-primary-700 font-semibold">Become a Seller</Link>
        </p>
      </div>
    </div>
  )
}