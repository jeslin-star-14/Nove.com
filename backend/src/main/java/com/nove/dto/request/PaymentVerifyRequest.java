package com.cadence.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * The three values Razorpay's checkout widget returns to the browser after a successful
 * payment, submitted to {@code PaymentController#verifyPayment}. {@code RazorpaySignatureValidator}
 * re-derives an HMAC from {@link #razorpayOrderId} + {@link #razorpayPaymentId} using
 * {@code RazorpayConfig#getKeySecret()} and compares it against {@link #razorpaySignature} —
 * the payment is only ever trusted if that comparison passes.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class PaymentVerifyRequest {

    @NotBlank(message = "Order ID is required")
    private Long orderId;

    @NotBlank(message = "Razorpay order ID is required")
    private String razorpayOrderId;

    @NotBlank(message = "Razorpay payment ID is required")
    private String razorpayPaymentId;

    @NotBlank(message = "Razorpay signature is required")
    private String razorpaySignature;
}