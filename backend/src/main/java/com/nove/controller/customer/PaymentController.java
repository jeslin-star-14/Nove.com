package com.cadence.controller.customer;

import com.cadence.dto.request.PaymentVerifyRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PaymentResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Drives the Razorpay payment lifecycle for an order: creating a gateway order to open the
 * checkout widget, verifying the signed response once the customer pays, and receiving
 * asynchronous webhook confirmation as a durability backstop.
 *
 * <p>The webhook endpoint is called directly by Razorpay's servers, not the browser, so it
 * cannot carry a customer JWT — it's opened with {@code permitAll()} at the method level
 * (overriding the class-level {@code @PreAuthorize}) and instead authenticated by verifying the
 * {@code X-Razorpay-Signature} header against {@code RazorpayConfig#getWebhookSecret()} inside
 * {@link PaymentService}. Remember to also add {@code /api/payments/webhook} to the
 * {@code permitAll()} matcher list in {@code SecurityConfig}.</p>
 */
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Slf4j
@Tag(name = "Payments", description = "Razorpay order creation, verification and webhook handling")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/{orderId}/create")
    @Operation(summary = "Create a Razorpay gateway order for a Cadence order, returning the id to open the checkout widget")
    public ResponseEntity<ApiResponse<PaymentResponse>> createPaymentOrder(@PathVariable Long orderId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        PaymentResponse payment = paymentService.createRazorpayOrder(orderId, customerId);
        return ResponseEntity.ok(ApiResponse.success("Payment order created successfully", payment));
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify a completed Razorpay payment's signature and confirm the order")
    public ResponseEntity<ApiResponse<PaymentResponse>> verifyPayment(
            @Valid @RequestBody PaymentVerifyRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        PaymentResponse payment = paymentService.verifyPayment(customerId, request);
        return ResponseEntity.ok(ApiResponse.success("Payment verified successfully", payment));
    }

    @GetMapping("/{orderId}/status")
    @Operation(summary = "Get the current payment status for one of the authenticated customer's own orders")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentStatus(@PathVariable Long orderId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        PaymentResponse payment = paymentService.getPaymentStatus(orderId, customerId);
        return ResponseEntity.ok(ApiResponse.success("Payment status fetched successfully", payment));
    }

    @PostMapping("/webhook")
    @PreAuthorize("permitAll()")
    @Operation(summary = "Razorpay server-to-server webhook — payment/refund event confirmation")
    public ResponseEntity<Void> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("X-Razorpay-Signature") String signature) {

        log.info("Received Razorpay webhook");
        paymentService.processWebhookEvent(payload, signature);
        return ResponseEntity.ok().build();
    }
}