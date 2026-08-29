import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { MdEmail, MdLock, MdPerson, MdPhone, MdVisibility, MdVisibilityOff, MdCheckCircle } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { registerSchema, type RegisterFormData } from '@/lib/validationSchemas'
import { APP_NAME } from '@/lib/constants'

const PASSWORD_RULES = [
  { test: (p: string) => p.length >= 8,        label: 'At least 8 characters' },
  { test: (p: string) => /[A-Z]/.test(p),       label: 'One uppercase letter' },
  { test: (p: string) => /[a-z]/.test(p),       label: 'One lowercase letter' },
  { test: (p: string) => /[0-9]/.test(p),       label: 'One number' },
  { test: (p: string) => /[^A-Za-z0-9]/.test(p),label: 'One special character' },
]

export function RegisterForm() {
  const { register: registerUser, isRegistering } = useAuth()
  const [showPassword, setShowPassword]   = useState(false)
  const [showConfirm,  setShowConfirm]    = useState(false)

  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const password = watch('password') ?? ''
  const onSubmit = (data: RegisterFormData) => registerUser(data)

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">F</span>
          </div>
          <span className="font-display font-bold text-2xl text-secondary-900">{APP_NAME}</span>
        </div>
        <h1 className="text-xl font-bold text-secondary-900">Create your account</h1>
        <p className="text-sm text-secondary-500 mt-1">Join thousands of fashion lovers today</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="First Name" required placeholder="John"
          leftIcon={<MdPerson size={18} />}
          {...register('firstName')} error={errors.firstName?.message}
        />
        <Input
          label="Last Name" required placeholder="Doe"
          leftIcon={<MdPerson size={18} />}
          {...register('lastName')} error={errors.lastName?.message}
        />
        <Input
          label="Email Address" type="email" required placeholder="you@example.com"
          leftIcon={<MdEmail size={18} />}
          {...register('email')} error={errors.email?.message}
        />
        <Input
          label="Phone Number" required placeholder="9876543210"
          leftIcon={<MdPhone size={18} />}
          {...register('phone')} error={errors.phone?.message}
        />

        <div>
          <Input
            label="Password" type={showPassword ? 'text' : 'password'} required placeholder="••••••••"
            leftIcon={<MdLock size={18} />}
            rightIcon={
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="pointer-events-auto">
                {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
              </button>
            }
            {...register('password')} error={errors.password?.message}
          />
          {password && (
            <div className="mt-2 grid grid-cols-1 gap-1">
              {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(password)
                return (
                  <div key={rule.label} className="flex items-center gap-1.5 text-xs">
                    <MdCheckCircle size={13} className={passed ? 'text-success-500' : 'text-secondary-300'} />
                    <span className={passed ? 'text-success-600' : 'text-secondary-400'}>{rule.label}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <Input
          label="Confirm Password" type={showConfirm ? 'text' : 'password'} required placeholder="••••••••"
          leftIcon={<MdLock size={18} />}
          rightIcon={
            <button type="button" onClick={() => setShowConfirm((s) => !s)} className="pointer-events-auto">
              {showConfirm ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
            </button>
          }
          {...register('confirmPassword')} error={errors.confirmPassword?.message}
        />

        <p className="text-xs text-secondary-500">
          By signing up, you agree to our{' '}
          <Link to="#" className="text-primary-600 hover:underline">Terms of Service</Link> and{' '}
          <Link to="#" className="text-primary-600 hover:underline">Privacy Policy</Link>.
        </p>

        <Button type="submit" fullWidth size="lg" loading={isRegistering}>
          Create Account
        </Button>
      </form>

      <p className="text-sm text-secondary-600 text-center mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">Sign in</Link>
      </p>
    </div>
  )
}