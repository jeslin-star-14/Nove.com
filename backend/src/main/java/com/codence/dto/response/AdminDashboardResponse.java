package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Platform-wide headline KPIs shown on {@code AdminDashboardController#getSummary}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {

    private long totalSellersCount;
    private long activeSellersCount;
    private long pendingSellerApprovalsCount;

    private long totalCustomersCount;
    private long newCustomersThisMonth;

    private long totalOrdersCount;
    private long ordersToday;
    private long pendingOrdersCount;

    private BigDecimal totalRevenue;
    private BigDecimal revenueThisMonth;
    private BigDecimal platformCommissionThisMonth;

    private long totalProductsCount;
    private long activeSubscriptionsCount;
}