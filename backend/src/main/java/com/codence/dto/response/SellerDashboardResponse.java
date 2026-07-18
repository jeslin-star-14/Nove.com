package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Headline KPIs shown on {@code SellerDashboardController#getSummary} — the figures a seller
 * wants at a glance the moment they log in.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SellerDashboardResponse {

    private long activeListingsCount;
    private long draftListingsCount;
    private long pendingOrdersCount;
    private long processingOrdersCount;

    private BigDecimal revenueThisMonth;
    private BigDecimal revenueLastMonth;
    private long ordersThisMonth;

    private BigDecimal averageRating;
    private long totalReviews;

    private String subscriptionPlanName;
    private String subscriptionStatus;
    private java.time.LocalDate subscriptionRenewalDate;

    private long lowStockProductsCount;
}