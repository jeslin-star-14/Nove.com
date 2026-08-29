package com.nove.controller.seller;

import com.nove.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/seller/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller Dashboard", description = "Seller dashboard and analytics endpoints")
public class SellerDashboardController {

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<?>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalProducts", 0);
        stats.put("totalOrders", 0);
        stats.put("totalRevenue", 0.0);
        stats.put("pendingOrders", 0);
        
        return ResponseEntity.ok(ApiResponse.success("Stats fetched successfully", stats));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<?>> getAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("salesData", java.util.Collections.emptyList());
        analytics.put("topProducts", java.util.Collections.emptyList());
        
        return ResponseEntity.ok(ApiResponse.success("Analytics fetched successfully", analytics));
    }

    @GetMapping("/current")
    public ResponseEntity<ApiResponse<?>> getCurrentDashboard() {
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("recentOrders", java.util.Collections.emptyList());
        dashboard.put("lowStockProducts", java.util.Collections.emptyList());
        
        return ResponseEntity.ok(ApiResponse.success("Dashboard data fetched successfully", dashboard));
    }
}
