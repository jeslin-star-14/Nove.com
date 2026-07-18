package com.cadence.dto.response;

import com.cadence.entity.enums.PaymentMethod;
import com.cadence.entity.enums.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Payment/gateway-order state returned across the Razorpay flow —
 * {@code PaymentController#createPaymentOrder} (returns {@link #razorpayOrderId} for the
 * checkout widget), {@code #verifyPayment}, and {@code #getPaymentStatus}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {

    private Long orderId;
    private String orderNumber;

    private String razorpayOrderId;
    private String razorpayPaymentId;

    private BigDecimal amount;
    private String currency;
    private PaymentMethod method;
    private PaymentStatus status;

    private LocalDateTime paidAt;
    private String failureReason;

    /** Razorpay's public key id, needed by the frontend to initialize the checkout widget. */
    private String razorpayKeyId;
}