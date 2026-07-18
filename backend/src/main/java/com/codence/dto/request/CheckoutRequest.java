package com.cadence.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * Pricing-preview payload for {@code CheckoutController#getCheckoutSummary} — used to show the
 * customer a subtotal/shipping/tax/discount breakdown for their current cart against a chosen
 * address and coupon, before they commit to placing the order.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class CheckoutRequest {

    @NotNull(message = "Shipping address is required")
    private Long shippingAddressId;

    @Size(max = 50, message = "Coupon code must not exceed 50 characters")
    private String couponCode;
}