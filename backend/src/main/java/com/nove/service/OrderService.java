package com.nove.service;

import com.nove.dto.response.PagedResponse;
import com.nove.dto.request.CheckoutRequest;
import com.nove.dto.response.OrderDetailResponse;
import com.nove.dto.response.OrderResponse;
import com.nove.dto.response.OrderSummaryResponse;
import com.nove.entity.Order;
import com.nove.exception.BusinessException;
import com.nove.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;

    public PagedResponse<OrderSummaryResponse> getAllOrders(int page, int size) {
        Page<Order> orderPage = orderRepository.findAll(PageRequest.of(page, size, Sort.by("createdAt").descending()));
        
        List<OrderSummaryResponse> content = orderPage.getContent().stream()
                .map(this::convertToSummary)
                .toList();

        return PagedResponse.of(orderPage, content);
    }

    public List<OrderResponse> getMyOrders() {
        return List.of();
    }

    public PagedResponse<Object> getOrdersBySellerId(Long sellerId, com.nove.entity.enums.OrderStatus status, org.springframework.data.domain.Pageable pageable) {
        return PagedResponse.of(org.springframework.data.domain.Page.empty(), List.of());
    }

    public OrderDetailResponse updateOrderStatusBySeller(Long sellerId, Long orderId, com.nove.entity.enums.OrderStatus status) {
        throw new RuntimeException("Update order status not yet implemented");
    }

    public OrderDetailResponse shipOrder(Long sellerId, Long orderId, String trackingNumber, String carrier) {
        throw new RuntimeException("Ship order not yet implemented");
    }

    public OrderDetailResponse getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new BusinessException("Order not found"));
        return convertToDetailResponse(order);
    }

    @Transactional
    public OrderResponse createOrder(CheckoutRequest request) {
        throw new BusinessException("Order creation not yet implemented");
    }

    private OrderSummaryResponse convertToSummary(Order order) {
        String paymentStatusStr = (order.getPayment() != null) 
                ? order.getPayment().getStatus().toString() 
                : "PENDING";
        
        return OrderSummaryResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerName(order.getCustomer().getFirstName() + " " + order.getCustomer().getLastName())
                .customerEmail(order.getCustomer().getEmail())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus().toString())
                .paymentStatus(paymentStatusStr)
                .createdAt(order.getCreatedAt())
                .build();
    }

    private OrderDetailResponse convertToDetailResponse(Order order) {
        String paymentStatusStr = (order.getPayment() != null) 
                ? order.getPayment().getStatus().toString() 
                : "PENDING";
        
        return OrderDetailResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .status(order.getStatus())
                .paymentStatus(paymentStatusStr)
                .subtotal(order.getSubtotal())
                .shippingFee(order.getShippingFee())
                // platformFee not present in OrderDetailResponse DTO
                .discountAmount(order.getDiscountAmount())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .build();
    }

    public OrderDetailResponse updateOrderStatus(Long orderId, com.nove.entity.enums.OrderStatus status) {
        throw new RuntimeException("Update order status not yet implemented");
    }

    public OrderDetailResponse cancelOrder(Long orderId, String reason) {
        throw new RuntimeException("Cancel order not yet implemented");
    }
}
