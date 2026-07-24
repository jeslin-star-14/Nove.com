package com.cadence.exception;

import lombok.Getter;

/**
 * Thrown by {@code PaymentServiceImpl} for any Razorpay-related failure — gateway order
 * creation failing, signature verification failing in
 * {@code RazorpaySignatureValidator}, or a webhook event that can't be reconciled against a
 * known {@code Payment} record. Deliberately distinct from {@link BusinessException} so
 * {@link GlobalExceptionHandler} can map it to a payment-specific status and so
 * {@code AdminReportController}-style monitoring can filter on payment failures specifically.
 *
 * <p>Mapped by {@link GlobalExceptionHandler} to HTTP 402 (Payment Required).</p>
 */
@Getter
public class PaymentException extends RuntimeException {

    private final String razorpayOrderId;

    public PaymentException(String message) {
        super(message);
        this.razorpayOrderId = null;
    }

    public PaymentException(String message, String razorpayOrderId) {
        super(message);
        this.razorpayOrderId = razorpayOrderId;
    }

    public PaymentException(String message, Throwable cause) {
        super(message, cause);
        this.razorpayOrderId = null;
    }
}