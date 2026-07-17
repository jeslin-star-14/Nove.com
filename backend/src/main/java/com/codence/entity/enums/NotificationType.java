package com.cadence.entity.enums;

/**
 * Categorizes a {@code Notification} record so the frontend can route it to the right icon/tab
 * and so {@code NotificationServiceImpl} knows which channels (in-app, email, both) apply by
 * default for a given event. Raised by order, seller-approval, and subscription workflows across
 * the service layer, and swept periodically by {@code NotificationScheduler} for scheduled
 * reminders (e.g. subscription expiring soon).
 */
public enum NotificationType {

    /** Order placed, confirmed, shipped, delivered, or cancelled. */
    ORDER_UPDATE,

    /** Payment succeeded, failed, or was refunded. */
    PAYMENT_UPDATE,

    /** Seller application approved or rejected. */
    SELLER_APPROVAL,

    /** Subscription renewal reminder, expiry, or payment failure. */
    SUBSCRIPTION_ALERT,

    /** A new review was posted on the seller's product. */
    PRODUCT_REVIEW,

    /** Product running low or out of stock — sent to the seller. */
    LOW_STOCK_ALERT,

    /** Platform-wide announcement or policy update, sent to all or a segment of users. */
    SYSTEM_ANNOUNCEMENT,

    /** Promotional message — new coupon, sale campaign, etc. */
    PROMOTIONAL
}