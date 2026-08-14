package com.nove.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlatformAnalyticsResponse {
    private BigDecimal totalRevenue;
    private BigDecimal monthlyRevenue;
    private Long totalOrders;
    private Long monthlyOrders;
    private List<Map<String, Object>> revenueChart;
    private List<Map<String, Object>> ordersChart;
    private List<Map<String, Object>> topSellingProducts;
    private List<Map<String, Object>> topSellers;
}
