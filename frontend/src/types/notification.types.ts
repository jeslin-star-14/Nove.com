export type NotificationType =
  | 'ORDER_PLACED' | 'ORDER_CONFIRMED' | 'ORDER_PACKED'
  | 'ORDER_SHIPPED' | 'ORDER_DELIVERED' | 'ORDER_CANCELLED'
  | 'PAYMENT_SUCCESS' | 'PAYMENT_FAILED'
  | 'SUBSCRIPTION_REMINDER' | 'SUBSCRIPTION_EXPIRED' | 'SUBSCRIPTION_BLOCKED'
  | 'SELLER_APPROVED' | 'SELLER_REJECTED' | 'SELLER_BLOCKED'
  | 'PASSWORD_RESET' | 'ACCOUNT_VERIFICATION'
  | 'REVIEW_POSTED' | 'GENERAL'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  referenceId?: string
  referenceType?: string
  actionUrl?: string
  createdAt: string
}