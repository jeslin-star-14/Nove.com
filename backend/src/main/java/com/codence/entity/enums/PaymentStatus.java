package com.cadence.entity.enums;

/**
 * Status of a {@code Payment} record against the Razorpay gateway, tracked independently of
 * {@link OrderStatus} since a single order's payment can fail and be retried without the order
 * itself changing state. Set by {@code PaymentServiceImpl} in response to
 * {@code PaymentController#verifyPayment} and the {@code /api/payments/webhook} callback.
 */
public enum PaymentStatus {

    /** Razorpay order created; the customer has not yet completed the checkout widget. */
    INITIATED,

    /** Signature-verified successful payment. */
    SUCCESS,

    /** Gateway reported a failed transaction (declined card, insufficient funds, etc.). */
    FAILED,

    /** Refund has been issued against a previously successful payment. */
    REFUNDED,

    /** A refund is in progress but not yet confirmed by the gateway. */
    REFUND_PENDING
}