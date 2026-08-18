package com.nove.service;

import com.nove.dto.response.AdminDashboardStatsResponse;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.PlatformAnalyticsResponse;
import com.nove.dto.response.SellerDashboardResponse;
import com.nove.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AdminDashboardStatsResponse getAdminDashboardStats() {
        return AdminDashboardStatsResponse.builder()
                .totalUsers(userRepository.count())
                .totalSellers(sellerProfileRepository.count())
                .totalProducts(productRepository.count())
                .totalOrders(orderRepository.count())
                .totalRevenue(BigDecimal.ZERO)
                .pendingSellerApprovals(0L)
                .activeSubscriptions(0L)
                .build();
    }

    public PlatformAnalyticsResponse getPlatformAnalytics(String period) {
        return PlatformAnalyticsResponse.builder()
                .totalRevenue(BigDecimal.ZERO)
                .monthlyRevenue(BigDecimal.ZERO)
                .totalOrders(0L)
                .monthlyOrders(0L)
                .revenueChart(List.of())
                .ordersChart(List.of())
                .topSellingProducts(List.of())
                .topSellers(List.of())
                .build();
    }

    public SellerDashboardResponse getSellerDashboardSummary(Long sellerId) {
        return new SellerDashboardResponse();
    }

    public PagedResponse<Object> getSellerRecentOrders(Long sellerId, Pageable pageable) {
        return PagedResponse.of(Page.empty(), List.of());
    }

    public List<Object> getSellerLowStockProducts(Long sellerId, int threshold, Pageable pageable) {
        return List.of();
    }

    public List<Object> getRecentActivity(int limit) {
        return List.of();
    }
}
