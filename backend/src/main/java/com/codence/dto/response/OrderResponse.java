package com.cadence.dto.response;

import com.cadence.entity.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Summary order view for list screens — customer order history, seller order list, admin order
 * list. See {@link OrderDetailResponse} for the full line-item breakdown.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {

    private Long id;
    private String orderNumber;
    private OrderStatus status;

    private int itemCount;
    private BigDecimal totalAmount;

    private String customerName;
    private String paymentStatus;

    private LocalDateTime createdAt;
}