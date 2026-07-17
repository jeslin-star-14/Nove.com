package com.cadence.entity.enums;

/**
 * The payment instrument used for a transaction, as reported by Razorpay in the payment
 * verification/webhook payload. Stored on {@code Payment} primarily for reporting and
 * customer-support purposes (e.g. {@code AdminReportController}'s sales report) rather than
 * to drive any business logic branching.
 */
public enum PaymentMethod {

    CARD,
    UPI,
    NET_BANKING,
    WALLET,
    EMI,
    COD
}