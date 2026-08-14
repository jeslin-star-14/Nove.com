package com.nove.controller.seller;

import com.nove.dto.response.ApiResponse;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.SubscriptionResponse;
import com.nove.security.SecurityUtils;
import com.nove.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Subscription management for the authenticated seller — viewing the current plan, browsing
 * available plans, subscribing or upgrading, cancelling, and reviewing billing history.
 *
 * <p>{@code subscribe} creates a Razorpay payment order for the plan's fee, mirroring the
 * customer checkout pattern: the subscription only activates once
 * {@link com.nove.service.PaymentService} confirms the payment, not at the moment this
 * endpoint is called. The plan catalog itself (creating/editing plans) is admin-only and lives
 * in {@code AdminSubscriptionController}; this controller only ever reads it.</p>
 */
@RestController
@RequestMapping("/api/seller/subscription")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller - Subscription", description = "Authenticated seller's subscription plan and billing")
public class SellerSubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/current")
    @Operation(summary = "Get the seller's current active subscription, including plan limits and renewal date")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> getCurrentSubscription() {
        Long sellerId = SecurityUtils.getCurrentUserId();
        SubscriptionResponse subscription = subscriptionService.getCurrentSubscription(sellerId);
        return ResponseEntity.ok(ApiResponse.success("Current subscription fetched successfully", subscription));
    }

    @GetMapping("/plans")
    @Operation(summary = "List all subscription plans available to subscribe or upgrade to")
    public ResponseEntity<ApiResponse<List<SubscriptionResponse>>> getAvailablePlans() {
        List<SubscriptionResponse> plans = subscriptionService.getAllPlans();
        return ResponseEntity.ok(ApiResponse.success("Subscription plans fetched successfully", plans));
    }

    @PostMapping("/subscribe")
    @Operation(summary = "Subscribe (or upgrade) to a plan — creates a payment order to complete via Razorpay")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> subscribe(@RequestParam Long planId) {
        Long sellerId = SecurityUtils.getCurrentUserId();
        SubscriptionResponse subscription = subscriptionService.subscribe(sellerId, planId);
        return ResponseEntity.ok(ApiResponse.success(
                "Subscription initiated — complete payment to activate", subscription));
    }

    @PutMapping("/cancel")
    @Operation(summary = "Cancel the seller's active subscription; remains usable until the current billing period ends")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> cancelSubscription(
            @RequestParam(required = false) String reason) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        SubscriptionResponse subscription = subscriptionService.cancelSubscription(sellerId, reason);
        return ResponseEntity.ok(ApiResponse.success("Subscription cancelled successfully", subscription));
    }

    @GetMapping("/billing-history")
    @Operation(summary = "Get the seller's subscription payment/invoice history")
    public ResponseEntity<ApiResponse<PagedResponse<SubscriptionResponse>>> getBillingHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<SubscriptionResponse> history = subscriptionService.getBillingHistory(sellerId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Billing history fetched successfully", history));
    }
}