package com.nove.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SellerSummaryResponse {
    private Long id;
    private String shopName;
    private String fullName;
    private String businessName;
    private String email;
    private String status;
    private Integer totalProducts;
    private Integer totalSales;
    private LocalDateTime createdAt;
}
