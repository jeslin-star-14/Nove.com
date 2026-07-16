package com.cadence.controller.seller;

import com.cadence.dto.common.ReportDto;
import com.cadence.dto.response.AnalyticsResponse;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Deeper sales and performance analytics for the authenticated seller, beyond the at-a-glance
 * figures on {@code SellerDashboardController} — revenue trends over a date range, best-selling
 * products, and payout/commission breakdowns.
 *
 * <p>All figures are scoped strictly to the authenticated seller's own products and orders;
 * {@link ReportService} must never aggregate across sellers here, unlike its admin-facing
 * platform-wide report methods.</p>
 */
@RestController
@RequestMapping("/api/seller/analytics")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller - Analytics", description = "Authenticated seller's sales trends and performance reporting")
public class SellerAnalyticsController {

    private final ReportService reportService;

    @GetMapping("/sales")
    @Operation(summary = "Get sales trend analytics (orders, revenue) for a date range, bucketed by day/week/month")
    public ResponseEntity<ApiResponse<AnalyticsResponse>> getSalesAnalytics(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "DAILY") String period) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        AnalyticsResponse analytics = reportService.generateSellerSalesAnalytics(sellerId, startDate, endDate, period);
        return ResponseEntity.ok(ApiResponse.success("Sales analytics fetched successfully", analytics));
    }

    @GetMapping("/top-products")
    @Operation(summary = "Get the seller's best-selling products for a date range, ranked by units sold or revenue")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getTopProducts(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "10") int limit) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        List<ProductResponse> topProducts = reportService.getSellerTopProducts(sellerId, startDate, endDate, limit);
        return ResponseEntity.ok(ApiResponse.success("Top products fetched successfully", topProducts));
    }

    @GetMapping("/revenue")
    @Operation(summary = "Get a revenue breakdown for a date range — gross sales, platform commission, net payout")
    public ResponseEntity<ApiResponse<ReportDto>> getRevenueBreakdown(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ReportDto revenue = reportService.generateSellerRevenueBreakdown(sellerId, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Revenue breakdown fetched successfully", revenue));
    }
}