package com.cadence.controller.admin;

import com.cadence.dto.request.SubscriptionPlanRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.SubscriptionResponse;
import com.cadence.entity.enums.SubscriptionStatus;
import com.cadence.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Administers the seller subscription system: managing the subscription plan catalog
 * (Free / Basic / Premium tiers, pricing, feature limits) and overseeing individual sellers'
 * active subscriptions.
 *
 * <p>Plan changes here affect what sellers see on {@code SellerSubscriptionPage} and don't
 * retroactively alter subscriptions already in progress — {@link SubscriptionService} is
 * expected to apply new plan terms only from the next billing cycle.</p>
 */
@RestController
@RequestMapping("/api/admin/subscriptions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Subscriptions", description = "Subscription plan catalog and seller subscription oversight")
public class AdminSubscriptionController {

    private final SubscriptionService subscriptionService;

    // ---- Plan catalog management ----

    @GetMapping("/plans")
    @Operation(summary = "List all subscription plans available to sellers")
    public ResponseEntity<ApiResponse<List<SubscriptionResponse>>> getPlans() {
        List<SubscriptionResponse> plans = subscriptionService.getAllPlans();
        return ResponseEntity.ok(ApiResponse.success("Subscription plans fetched successfully", plans));
    }

    @PostMapping("/plans")
    @Operation(summary = "Create a new subscription plan")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> createPlan(
            @Valid @RequestBody SubscriptionPlanRequest request) {

        SubscriptionResponse plan = subscriptionService.createPlan(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Subscription plan created successfully", plan));
    }

    @PutMapping("/plans/{planId}")
    @Operation(summary = "Update an existing subscription plan's pricing or feature limits")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> updatePlan(
            @PathVariable Long planId,
            @Valid @RequestBody SubscriptionPlanRequest request) {

        SubscriptionResponse plan = subscriptionService.updatePlan(planId, request);
        return ResponseEntity.ok(ApiResponse.success("Subscription plan updated successfully", plan));
    }

    @DeleteMapping("/plans/{planId}")
    @Operation(summary = "Retire a subscription plan — rejected if sellers are actively subscribed to it")
    public ResponseEntity<ApiResponse<Void>> deletePlan(@PathVariable Long planId) {
        subscriptionService.deletePlan(planId);
        return ResponseEntity.ok(ApiResponse.success("Subscription plan deleted successfully", null));
    }

    // ---- Seller subscription oversight ----

    @GetMapping
    @Operation(summary = "List seller subscriptions, optionally filtered by status (ACTIVE, EXPIRED, CANCELLED)")
    public ResponseEntity<ApiResponse<PagedResponse<SubscriptionResponse>>> getSellerSubscriptions(
            @RequestParam(required = false) SubscriptionStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<SubscriptionResponse> subscriptions =
                subscriptionService.getSellerSubscriptions(status, pageable);
        return ResponseEntity.ok(ApiResponse.success("Seller subscriptions fetched successfully", subscriptions));
    }

    @GetMapping("/{subscriptionId}")
    @Operation(summary = "Get a single seller subscription's detail, including billing history")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> getSubscriptionById(
            @PathVariable Long subscriptionId) {

        SubscriptionResponse subscription = subscriptionService.getSubscriptionById(subscriptionId);
        return ResponseEntity.ok(ApiResponse.success("Subscription fetched successfully", subscription));
    }

    @PutMapping("/{subscriptionId}/cancel")
    @Operation(summary = "Cancel a seller's active subscription on their behalf, e.g. for a billing dispute")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> cancelSubscription(
            @PathVariable Long subscriptionId,
            @RequestParam(required = false) String reason) {

        SubscriptionResponse subscription = subscriptionService.cancelSubscriptionByAdmin(subscriptionId, reason);
        return ResponseEntity.ok(ApiResponse.success("Subscription cancelled successfully", subscription));
    }
}