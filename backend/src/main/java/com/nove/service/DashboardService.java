package com.nove.service;

import com.nove.dto.response.AdminDashboardStatsResponse;
import com.nove.dto.response.PlatformAnalyticsResponse;
import com.nove.repository.*;
import lombok.RequiredArgsConstructor;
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
}
