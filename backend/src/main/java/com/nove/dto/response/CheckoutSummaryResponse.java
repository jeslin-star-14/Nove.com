package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Pricing preview returned by {@code CheckoutController#getCheckoutSummary} — the breakdown a
 * customer reviews before committing to {@code CheckoutController#placeOrder}. Recomputed live
 * from the cart, chosen address and coupon on every call; nothing here is persisted until the
 * order is actually placed.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutSummaryResponse {

    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;

    private String couponCode;
    private boolean couponValid;
    private String couponMessage;

    private boolean freeShippingApplied;
}