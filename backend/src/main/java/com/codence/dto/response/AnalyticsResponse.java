package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Trend analytics for a date range, bucketed by day/week/month — returned by
 * {@code AdminDashboardController#getAnalytics}, {@code AdminReportController#getRevenueSummary}
 * and {@code SellerAnalyticsController#getSalesAnalytics}. {@link #dataPoints} is the
 * time-series the frontend plots as a chart; the totals alongside it are the same data
 * pre-aggregated so the frontend doesn't need to sum the series itself.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {

    private LocalDate startDate;
    private LocalDate endDate;
    private String period;

    private BigDecimal totalRevenue;
    private long totalOrders;
    private BigDecimal averageOrderValue;

    @Builder.Default
    private List<DataPoint> dataPoints = new java.util.ArrayList<>();

    /**
     * A single bucket in the trend series — e.g. one day's or one week's revenue and order count.
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DataPoint {
        private LocalDate date;
        private BigDecimal revenue;
        private long orderCount;
    }
}