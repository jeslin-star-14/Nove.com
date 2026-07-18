package com.cadence.dto.common;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * General-purpose report container returned by {@code AdminReportController} (sales, seller
 * performance, product performance) and {@code SellerAnalyticsController#getRevenueBreakdown}.
 *
 * <p>Rather than one narrow DTO per report type, this holds a small set of common summary totals
 * plus a flexible {@link #rows} list of {@link ReportRow} — each row is a label with a metrics
 * map, so a sales report's rows might be dates, a seller-performance report's rows might be
 * seller names, and a product-performance report's rows might be product names, all through the
 * same shape. {@code ReportServiceImpl} decides what the rows and metric keys mean for a given
 * {@code reportType}; the frontend renders whatever keys it receives.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportDto {

    private String reportType;
    private LocalDate startDate;
    private LocalDate endDate;
    private String generatedAt;

    // ---- Common summary totals, populated where relevant to the report type ----
    private BigDecimal totalRevenue;
    private BigDecimal totalCommission;
    private BigDecimal netPayout;
    private long totalOrders;
    private long totalUnitsSold;

    @Builder.Default
    private List<ReportRow> rows = new ArrayList<>();

    /**
     * One row of a report — e.g. one day, one seller, or one product — paired with an
     * open-ended set of named metrics so different report types can carry different figures
     * without each needing its own DTO.
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReportRow {
        private String label;

        @Builder.Default
        private Map<String, BigDecimal> metrics = new LinkedHashMap<>();
    }
}