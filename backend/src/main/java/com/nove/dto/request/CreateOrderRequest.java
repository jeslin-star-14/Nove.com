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
 * Order placement payload for {@code CheckoutController#placeOrder} — the final step of
 * checkout, converting the customer's current {@code Cart} into an {@code Order} in
 * {@code OrderStatus.PENDING_PAYMENT}. Pricing itself is not trusted from the client; it is
 * always recomputed server-side by {@code OrderServiceImpl} from live cart/product data.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class CreateOrderRequest {

    @NotNull(message = "Shipping address is required")
    private Long shippingAddressId;

    /** Defaults to the shipping address if omitted — set explicitly only when billing differs. */
    private Long billingAddressId;

    @Size(max = 50, message = "Coupon code must not exceed 50 characters")
    private String couponCode;

    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String customerNote;
}