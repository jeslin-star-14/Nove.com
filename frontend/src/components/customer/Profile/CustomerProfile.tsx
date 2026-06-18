import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MdEdit, MdSave, MdCameraAlt, MdSecurity, MdPerson } from 'react-icons/md'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { SectionLoader } from '@/components/ui/Spinner'
import { userService } from '@/services/userService'
import { useFileUpload } from '@/hooks/useFileUpload'
import { useAuth } from '@/hooks/useAuth'
import { updateProfileSchema, changePasswordSchema, type UpdateProfileFormData, type ChangePasswordFormData } from '@/lib/validationSchemas'
import { getInitials } from '@/lib/formatters'
import toast from 'react-hot-toast'

export function CustomerProfile() {
  const qc = useQueryClient()
  const { user, updateUser, changePassword, isChangingPassword } = useAuth()
  const { uploadImage, uploading } = useFileUpload()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['customer', 'profile'],
    queryFn: async () => { const { data } = await userService.getProfile(); return data.data },
  })

  const [editing, setEditing]         = useState(false)
  const [pwModalOpen, setPwModalOpen] = useState(false)

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
  })
  const {
    register: pwRegister, handleSubmit: pwHandleSubmit, reset: pwReset,
    formState: { errors: pwErrors },
  } = useForm<ChangePasswordFormData>({ resolver: zodResolver(changePasswordSchema) })

  useEffect(() => { if (profile) reset({ fullName: profile.fullName, mobileNumber: (profile as any).mobileNumber }) }, [profile, reset])

  const updateMutation = useMutation({
    mutationFn: (data: UpdateProfileFormData) => userService.updateProfile(data),
    onSuccess: ({ data }) => {
      qc.invalidateQueries({ queryKey: ['customer', 'profile'] })
      updateUser(data.data)
      setEditing(false)
      toast.success('Profile updated successfully.')
    },
    onError: () => toast.error('Failed to update profile.'),
  })

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const result = await userService.uploadAvatar(Object.assign(new FormData(), {}))
    // Build FormData properly
    const fd = new FormData(); fd.append('file', file)
    const res = await userService.uploadAvatar(fd)
    updateUser({ profilePictureUrl: res.data.data.url })
    qc.invalidateQueries({ queryKey: ['customer', 'profile'] })
    toast.success('Profile picture updated.')
  }

  const onChangePassword = (data: ChangePasswordFormData) => {
    changePassword(data)
    setPwModalOpen(false)
    pwReset()
  }

  if (isLoading) return <SectionLoader message="Loading profile…" />

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10" />
        <div className="flex items-center gap-4 relative">
          <div className="relative">
            <div className="w-18 h-18 w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold border-2 border-white/30 overflow-hidden">
              {user?.profilePictureUrl ? <img src={user.profilePictureUrl} alt={user.fullName} className="w-full h-full object-cover" /> : getInitials(user?.fullName ?? '')}
            </div>
            <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white flex items-center justify-center cursor-pointer shadow-md">
              <MdCameraAlt size={14} className="text-primary-600" />
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
            </label>
          </div>
          <div>
            <h1 className="text-lg font-bold">{user?.fullName}</h1>
            <p className="text-sm text-white/80 mt-0.5">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Personal info */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100 bg-secondary-50">
          <h3 className="text-sm font-semibold text-secondary-900 flex items-center gap-2"><MdPerson size={16} className="text-primary-600" /> Personal Information</h3>
          {!editing && <Button variant="outline" size="xs" icon={<MdEdit size={13} />} onClick={() => setEditing(true)}>Edit</Button>}
        </div>
        <form className="p-5 space-y-4" onSubmit={handleSubmit((d) => updateMutation.mutate(d))}>
          <Input label="Full Name" {...register('fullName')} disabled={!editing} error={errors.fullName?.message} />
          <Input label="Email" value={user?.email} disabled hint="Email cannot be changed" />
          <Input label="Mobile Number" {...register('mobileNumber')} disabled={!editing} error={errors.mobileNumber?.message} />

          {editing && (
            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => { setEditing(false); reset() }}>Cancel</Button>
              <Button type="submit" size="sm" icon={<MdSave size={15} />} loading={updateMutation.isPending} disabled={!isDirty}>Save Changes</Button>
            </div>
          )}
        </form>
      </div>

      {/* Security */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-secondary-100 bg-secondary-50">
          <h3 className="text-sm font-semibold text-secondary-900 flex items-center gap-2"><MdSecurity size={16} className="text-primary-600" /> Security</h3>
        </div>
        <div className="p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-secondary-900">Password</p>
            <p className="text-xs text-secondary-500 mt-0.5">Keep your account secure</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPwModalOpen(true)}>Change Password</Button>
        </div>
      </div>

      {/* Change password modal */}
      <Modal
        isOpen={pwModalOpen}
        onClose={() => setPwModalOpen(false)}
        title="Change Password"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPwModalOpen(false)}>Cancel</Button>
            <Button loading={isChangingPassword} onClick={pwHandleSubmit(onChangePassword)}>Update Password</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={pwHandleSubmit(onChangePassword)}>
          <Input label="Current Password" type="password" required {...pwRegister('currentPassword')} error={pwErrors.currentPassword?.message} />
          <Input label="New Password" type="password" required {...pwRegister('newPassword')} error={pwErrors.newPassword?.message} />
          <Input label="Confirm New Password" type="password" required {...pwRegister('confirmPassword')} error={pwErrors.confirmPassword?.message} />
        </form>
      </Modal>
    </div>
  )
}