package com.cadence.controller.admin;

import com.cadence.dto.response.AdminDashboardStatsResponse;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PlatformAnalyticsResponse;
import com.cadence.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

/**
 * REST controller exposing platform-level statistics and analytics to
 * the Super Admin dashboard.
 *
 * <p>All endpoints are restricted to {@code ROLE_SUPER_ADMIN} via the
 * URL pattern in {@link com.cadence.config.SecurityConfig} and
 * additionally guarded by {@code @PreAuthorize} at the method level for
 * defence-in-depth.
 *
 * <p>Base path: {@code /api/admin/dashboard}
 */
@RestController
@RequestMapping("/admin/dashboard")
@PreAuthorize("hasRole('SUPER_ADMIN')")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final DashboardService dashboardService;

    /**
     * Returns aggregate platform statistics for the dashboard headline
     * cards: total revenue, sellers (active/blocked/pending), customers,
     * products, orders, and period-over-period growth rates.
     *
     * @return {@link AdminDashboardStatsResponse} wrapped in {@link ApiResponse}
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminDashboardStatsResponse>> getDashboardStats() {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Dashboard stats fetched successfully",
                dashboardService.getAdminDashboardStats()
            )
        );
    }

    /**
     * Returns monthly revenue, order trends, category revenue breakdown,
     * top-performing sellers, and recent platform activity log entries
     * for the analytics section of the Super Admin dashboard.
     *
     * @param period optional aggregation period — {@code 3m}, {@code 6m},
     *               or {@code 1y}; defaults to {@code 6m} when absent
     * @return {@link PlatformAnalyticsResponse} wrapped in {@link ApiResponse}
     */
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<PlatformAnalyticsResponse>> getPlatformAnalytics(
        @RequestParam(defaultValue = "6m") String period
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Platform analytics fetched successfully",
                dashboardService.getPlatformAnalytics(period)
            )
        );
    }

    /**
     * Returns daily revenue totals for the given date range, used to
     * populate the fine-grained daily chart on the admin dashboard.
     *
     * @param startDate inclusive start of the range (ISO date: yyyy-MM-dd)
     * @param endDate   inclusive end of the range (ISO date: yyyy-MM-dd)
     */
    @GetMapping("/daily-revenue")
    public ResponseEntity<ApiResponse<?>> getDailyRevenue(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Daily revenue data fetched successfully",
                dashboardService.getDailyRevenue(startDate, endDate)
            )
        );
    }
}