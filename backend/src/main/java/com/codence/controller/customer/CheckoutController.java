package com.cadence.controller.customer;

import com.cadence.dto.request.CheckoutRequest;
import com.cadence.dto.request.CreateOrderRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.CheckoutSummaryResponse;
import com.cadence.dto.response.OrderResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Drives the checkout flow: pricing a prospective order (subtotal, shipping, tax, coupon
 * discount) before commitment, then converting the cart into a real {@code Order} once the
 * customer confirms.
 *
 * <p>Order placement here creates the order in a {@code PENDING_PAYMENT} state; the order only
 * moves to {@code CONFIRMED} once {@link com.cadence.controller.customer.PaymentController}
 * verifies a successful Razorpay payment against it. Kept as a separate controller from
 * {@code CustomerOrderController} because checkout is a multi-step workflow (summary → place)
 * rather than a CRUD resource.</p>
 */
@RestController
@RequestMapping("/api/checkout")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Checkout", description = "Cart-to-order checkout flow")
public class CheckoutController {

    private final OrderService orderService;

    @PostMapping("/summary")
    @Operation(summary = "Price a prospective order — subtotal, shipping, tax and coupon discount — without placing it")
    public ResponseEntity<ApiResponse<CheckoutSummaryResponse>> getCheckoutSummary(
            @Valid @RequestBody CheckoutRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        CheckoutSummaryResponse summary = orderService.getCheckoutSummary(customerId, request);
        return ResponseEntity.ok(ApiResponse.success("Checkout summary calculated successfully", summary));
    }

    @PostMapping("/place-order")
    @Operation(summary = "Place the order from the current cart — creates the order in PENDING_PAYMENT status")
    public ResponseEntity<ApiResponse<OrderResponse>> placeOrder(
            @Valid @RequestBody CreateOrderRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        OrderResponse order = orderService.placeOrder(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Order placed successfully — proceed to payment", order));
    }
}