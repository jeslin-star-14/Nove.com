package com.cadence.entity.enums;

/**
 * Fulfillment lifecycle of an {@code Order} (and, per line item, the seller's portion of it —
 * see {@code SellerOrderController}). Enforced as a forward-moving state machine inside
 * {@code OrderServiceImpl}; skipping states (e.g. jumping straight from {@code PENDING_PAYMENT}
 * to {@code DELIVERED}) should be rejected as an invalid transition except for explicit
 * administrator overrides via {@code AdminOrderController#updateOrderStatus}.
 */
public enum OrderStatus {

    /** Order record created at checkout; awaiting payment confirmation from the gateway.
     *  Reserved stock, not yet decremented. */
    PENDING_PAYMENT,

    /** Payment verified by {@code PaymentService} — order is confirmed and queued for the seller
     *  to begin fulfillment. */
    CONFIRMED,

    /** The seller has acknowledged the order and is preparing it for dispatch. */
    PROCESSING,

    /** Handed off to the shipping carrier; tracking details have been attached. */
    SHIPPED,

    /** Confirmed as received by the customer — the terminal successful state. */
    DELIVERED,

    /** Cancelled before delivery, by the customer, seller, or an administrator. See the
     *  cancellation reason recorded alongside the order. */
    CANCELLED,

    /** Delivered but subsequently returned by the customer; a refund is typically in progress
     *  or completed. */
    RETURNED,

    /** Payment or order amount has been refunded to the customer, in full or in part. */
    REFUNDED
}