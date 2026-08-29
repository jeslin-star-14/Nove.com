import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import {
  MdPerson, MdEmail, MdPhone, MdLock, MdStore, MdLocationOn,
  MdAccountBalance, MdDescription, MdArrowBack, MdArrowForward,
  MdCheckCircle, MdVisibility, MdVisibilityOff,
} from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { FileUpload, UploadedFilePill } from '@/components/ui/FileUpload'
import { sellerService } from '@/services/sellerService'
import { useFileUpload } from '@/hooks/useFileUpload'
import { sellerRegisterSchema, type SellerRegisterFormData } from '@/lib/validationSchemas'
import { INDIAN_STATES, BUSINESS_TYPE_LABELS, APP_NAME } from '@/lib/constants'
import toast from 'react-hot-toast'

const STEPS = ['Personal', 'Business', 'Bank Details', 'Documents'] as const

const BUSINESS_TYPE_OPTIONS = Object.entries(BUSINESS_TYPE_LABELS).map(([value, label]) => ({ label, value }))
const STATE_OPTIONS = INDIAN_STATES.map((s) => ({ label: s, value: s }))

interface DocFile { file: File; url: string }

export default function SellerRegisterPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting]     = useState(false)
  const { uploadDocument } = useFileUpload()

  const [docs, setDocs] = useState<Record<string, DocFile | null>>({
    identityProof: null, gstCertificate: null, shopRegistration: null,
    businessProof: null, bankProof: null,
  })

  const {
    register, handleSubmit, trigger, formState: { errors },
  } = useForm<SellerRegisterFormData>({
    resolver: zodResolver(sellerRegisterSchema),
    defaultValues: { businessType: 'SOLE_PROPRIETORSHIP' },
  })

  const STEP_FIELDS: Record<number, (keyof SellerRegisterFormData)[]> = {
    0: ['fullName', 'email', 'mobileNumber', 'password', 'confirmPassword'],
    1: ['shopName', 'businessAddress', 'businessCity', 'businessState', 'businessPincode', 'businessType', 'gstNumber', 'panNumber'],
    2: ['bankAccountHolderName', 'bankAccountNumber', 'bankIfscCode', 'bankName'],
    3: [],
  }

  const nextStep = async () => {
    const valid = await trigger(STEP_FIELDS[step])
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }
  const prevStep = () => setStep((s) => Math.max(s - 1, 0))

  const handleDocUpload = (key: string, files: File[]) => {
    const file = files[0]
    if (file) setDocs((d) => ({ ...d, [key]: { file, url: URL.createObjectURL(file) } }))
  }

  const onSubmit = async (data: SellerRegisterFormData) => {
    setSubmitting(true)
    try {
      const nameParts = data.fullName.trim().split(/\s+/)
      await sellerService.register({
        firstName: nameParts[0],
        lastName: nameParts.slice(1).join(' ') || nameParts[0],
        email: data.email,
        phone: data.mobileNumber,
        password: data.password,
        confirmPassword: data.confirmPassword,
        shopName: data.shopName,
        description: data.businessAddress,
        businessType: data.businessType,
        taxId: data.gstNumber || data.panNumber || 'PENDING',
      })

      toast.success('Application submitted! We will review and notify you via email.')
      navigate('/login')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-secondary-900">Become a Seller on {APP_NAME}</h1>
        <p className="text-sm text-secondary-500 mt-1">Complete your application in 4 simple steps</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-between mb-8">
        {STEPS.map((label, i) => (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                i < step ? 'bg-success-500 text-white' : i === step ? 'bg-primary-600 text-white' : 'bg-secondary-100 text-secondary-400'
              }`}>
                {i < step ? <MdCheckCircle size={18} /> : i + 1}
              </div>
              <span className={`text-xs font-medium ${i === step ? 'text-primary-600' : 'text-secondary-400'}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < step ? 'bg-success-400' : 'bg-secondary-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-6 space-y-4">
        {/* Step 0: Personal */}
        {step === 0 && (
          <>
            <h2 className="text-base font-semibold text-secondary-900 flex items-center gap-2"><MdPerson size={18} className="text-primary-600" /> Personal Information</h2>
            <Input label="Full Name" required {...register('fullName')} error={errors.fullName?.message} />
            <Input label="Email Address" type="email" required leftIcon={<MdEmail size={16} />} {...register('email')} error={errors.email?.message} />
            <Input label="Mobile Number" required leftIcon={<MdPhone size={16} />} {...register('mobileNumber')} error={errors.mobileNumber?.message} />
            <Input
              label="Password" type={showPassword ? 'text' : 'password'} required leftIcon={<MdLock size={16} />}
              rightIcon={<button type="button" onClick={() => setShowPassword((s) => !s)} className="pointer-events-auto">{showPassword ? <MdVisibilityOff size={16} /> : <MdVisibility size={16} />}</button>}
              {...register('password')} error={errors.password?.message}
            />
            <Input label="Confirm Password" type={showPassword ? 'text' : 'password'} required leftIcon={<MdLock size={16} />} {...register('confirmPassword')} error={errors.confirmPassword?.message} />
          </>
        )}

        {/* Step 1: Business */}
        {step === 1 && (
          <>
            <h2 className="text-base font-semibold text-secondary-900 flex items-center gap-2"><MdStore size={18} className="text-primary-600" /> Business Information</h2>
            <Input label="Shop Name" required leftIcon={<MdStore size={16} />} {...register('shopName')} error={errors.shopName?.message} />
            <Textarea label="Business Address" required {...register('businessAddress')} error={errors.businessAddress?.message} />
            <div className="grid grid-cols-3 gap-3">
              <Input label="City" required {...register('businessCity')} error={errors.businessCity?.message} />
              <Select label="State" required options={STATE_OPTIONS} {...register('businessState')} placeholder="Select…" error={errors.businessState?.message} />
              <Input label="Pincode" required {...register('businessPincode')} error={errors.businessPincode?.message} />
            </div>
            <Select label="Business Type" required options={BUSINESS_TYPE_OPTIONS} {...register('businessType')} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="GST Number" {...register('gstNumber')} error={errors.gstNumber?.message} placeholder="22AAAAA0000A1Z5" />
              <Input label="PAN Number" {...register('panNumber')} error={errors.panNumber?.message} placeholder="ABCDE1234F" />
            </div>
            <Input label="Business Registration Number" {...register('businessRegistrationNumber')} />
          </>
        )}

        {/* Step 2: Bank */}
        {step === 2 && (
          <>
            <h2 className="text-base font-semibold text-secondary-900 flex items-center gap-2"><MdAccountBalance size={18} className="text-primary-600" /> Bank Details</h2>
            <Input label="Account Holder Name" required {...register('bankAccountHolderName')} error={errors.bankAccountHolderName?.message} />
            <Input label="Bank Name" required {...register('bankName')} error={errors.bankName?.message} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Account Number" required {...register('bankAccountNumber')} error={errors.bankAccountNumber?.message} />
              <Input label="IFSC Code" required {...register('bankIfscCode')} error={errors.bankIfscCode?.message} placeholder="SBIN0001234" />
            </div>
          </>
        )}

        {/* Step 3: Documents */}
        {step === 3 && (
          <>
            <h2 className="text-base font-semibold text-secondary-900 flex items-center gap-2"><MdDescription size={18} className="text-primary-600" /> Document Uploads</h2>
            <p className="text-xs text-secondary-500">Upload clear scans/photos. Accepted: PDF, JPG, PNG (max 10MB each)</p>

            {[
              { key: 'identityProof',     label: 'Government-issued Identity Proof' },
              { key: 'gstCertificate',    label: 'GST Certificate' },
              { key: 'shopRegistration',  label: 'Shop Registration Certificate' },
              { key: 'businessProof',     label: 'Business Proof Document' },
              { key: 'bankProof',         label: 'Bank Proof (cancelled cheque/passbook)' },
            ].map(({ key, label }) => (
              <div key={key}>
                <p className="text-sm font-medium text-secondary-700 mb-1.5">{label}</p>
                {docs[key] ? (
                  <UploadedFilePill name={docs[key]!.file.name} size={docs[key]!.file.size} onRemove={() => setDocs((d) => ({ ...d, [key]: null }))} />
                ) : (
                  <FileUpload accept={{ 'application/pdf': [], 'image/jpeg': [], 'image/png': [] }} maxFiles={1} onFiles={(files) => handleDocUpload(key, files)} />
                )}
              </div>
            ))}
          </>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4 border-t border-secondary-100">
          {step > 0 ? (
            <Button type="button" variant="outline" icon={<MdArrowBack size={16} />} onClick={prevStep}>Back</Button>
          ) : <div />}

          {step < STEPS.length - 1 ? (
            <Button type="button" icon={<MdArrowForward size={16} />} iconPosition="right" onClick={nextStep}>Continue</Button>
          ) : (
            <Button type="submit" loading={submitting}>Submit Application</Button>
          )}
        </div>
      </form>

      <p className="text-sm text-secondary-500 text-center mt-6">
        Already registered? <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
      </p>
    </div>
  )
}