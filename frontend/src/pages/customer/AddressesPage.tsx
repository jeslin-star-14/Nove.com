import React from 'react'
import { AddressManager } from '@/components/customer/Addresses/AddressManager'

/**
 * Route wrapper for the customer's saved delivery addresses:
 * add, edit, delete, and set-default actions per address card.
 */
export default function AddressesPage() {
  return <AddressManager />
}