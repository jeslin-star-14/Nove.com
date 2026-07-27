package com.cadence.dto.response;

import com.cadence.entity.enums.SubscriptionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Dual-purpose response used by {@code AdminSubscriptionController} and
 * {@code SellerSubscriptionController} for both the plan catalog (fields prefixed {@code plan*})
 * and an individual seller's subscription/billing-history record (the remaining fields). Kept as
 * one class since both controllers already model plans and subscriptions as closely related
 * concepts on the same screen — split into two DTOs if the plan-catalog and subscription views
 * diverge further.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubscriptionResponse {

    // ---- Plan fields (populated when representing a SubscriptionPlan) ----
    private Long planId;
    private String planName;
    private String planDescription;
    private BigDecimal planPrice;
    private Integer billingCycleDays;
    private Integer productListingLimit;
    private BigDecimal commissionRate;
    @Builder.Default
    private List<String> features = new ArrayList<>();
    private boolean planActive;

    // ---- Subscription fields (populated when representing a SellerSubscription) ----
    private Long subscriptionId;
    private Long sellerId;
    private String sellerShopName;
    private SubscriptionStatus status;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean autoRenew;
    private BigDecimal amountPaid;
    private String razorpayPaymentId;
    private String cancellationReason;
}