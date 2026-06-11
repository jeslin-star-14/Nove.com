export interface Address {
  id: string
  fullName: string
  mobileNumber: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
  country: string
  addressType: 'HOME' | 'WORK' | 'OTHER'
  isDefault: boolean
}

export interface AddressRequest {
  fullName: string
  mobileNumber: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
  country?: string
  addressType: 'HOME' | 'WORK' | 'OTHER'
  isDefault?: boolean
}

export interface UpdateProfileRequest {
  fullName: string
  mobileNumber?: string
  profilePictureUrl?: string
}