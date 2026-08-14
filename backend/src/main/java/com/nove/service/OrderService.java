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

        return new PagedResponse<>(
                content,
                orderPage.getNumber(),
                orderPage.getSize(),
                orderPage.getTotalElements(),
                orderPage.getTotalPages(),
                orderPage.isLast()
        );
    }

    public List<OrderResponse> getMyOrders() {
        return List.of();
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
        return OrderSummaryResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerName(order.getUser().getFirstName() + " " + order.getUser().getLastName())
                .customerEmail(order.getUser().getEmail())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus().name())
                .paymentStatus(order.getPaymentStatus().name())
                .createdAt(order.getCreatedAt())
                .build();
    }

    private OrderDetailResponse convertToDetailResponse(Order order) {
        return OrderDetailResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .status(order.getStatus().name())
                .paymentStatus(order.getPaymentStatus().name())
                .subtotal(order.getSubtotal())
                .shippingFee(order.getShippingFee())
                .platformFee(order.getPlatformFee())
                .discount(order.getDiscount())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .build();
    }
}
