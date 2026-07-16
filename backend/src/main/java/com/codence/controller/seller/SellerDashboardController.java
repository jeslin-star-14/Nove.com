package com.cadence.controller.seller;

import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.OrderResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.dto.response.SellerDashboardResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Landing-page dashboard for the authenticated seller — headline KPIs (active listings,
 * pending orders, this month's revenue, subscription status), plus quick-glance recent
 * activity and inventory alerts.
 *
 * <p>Deeper trend analysis and reporting live in {@link com.cadence.controller.seller.SellerAnalyticsController};
 * this controller is intentionally limited to the at-a-glance figures a seller wants the moment
 * they log in.</p>
 */
@RestController
@RequestMapping("/api/seller/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller Dashboard", description = "Authenticated seller's headline KPIs and activity feed")
public class SellerDashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    @Operation(summary = "Get headline KPIs — active listings, pending orders, revenue, subscription status")
    public ResponseEntity<ApiResponse<SellerDashboardResponse>> getSummary() {
        Long sellerId = SecurityUtils.getCurrentUserId();
        SellerDashboardResponse summary = dashboardService.getSellerDashboardSummary(sellerId);
        return ResponseEntity.ok(ApiResponse.success("Dashboard summary fetched successfully", summary));
    }

    @GetMapping("/recent-orders")
    @Operation(summary = "Get the seller's most recent orders")
    public ResponseEntity<ApiResponse<PagedResponse<OrderResponse>>> getRecentOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<OrderResponse> orders = dashboardService.getSellerRecentOrders(sellerId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Recent orders fetched successfully", orders));
    }

    @GetMapping("/low-stock-products")
    @Operation(summary = "Get products running low on stock, so the seller knows to restock")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getLowStockProducts(
            @RequestParam(defaultValue = "10") int threshold,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "stockQuantity"));
        PagedResponse<ProductResponse> lowStock =
                dashboardService.getSellerLowStockProducts(sellerId, threshold, pageable);
        return ResponseEntity.ok(ApiResponse.success("Low stock products fetched successfully", lowStock));
    }
}