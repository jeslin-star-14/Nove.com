package com.cadence.controller.customer;

import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.OrderDetailResponse;
import com.cadence.dto.response.OrderResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.entity.enums.OrderStatus;
import com.cadence.security.SecurityUtils;
import com.cadence.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Order history and self-service order actions for the authenticated customer.
 *
 * <p>Every lookup is scoped to the current user's id — {@link OrderService} is expected to
 * verify ownership internally (order belongs to this customer) and throw
 * {@code ResourceNotFoundException} rather than leaking another customer's order data through
 * an id-guessing attack.</p>
 */
@RestController
@RequestMapping("/api/customer/orders")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer - Orders", description = "Authenticated customer's own order history and actions")
public class CustomerOrderController {

    private final OrderService orderService;

    @GetMapping
    @Operation(summary = "List the authenticated customer's orders, optionally filtered by status")
    public ResponseEntity<ApiResponse<PagedResponse<OrderResponse>>> getMyOrders(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Long customerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<OrderResponse> orders = orderService.getOrdersByCustomerId(customerId, status, pageable);
        return ResponseEntity.ok(ApiResponse.success("Orders fetched successfully", orders));
    }

    @GetMapping("/{orderId}")
    @Operation(summary = "Get full detail of one of the authenticated customer's own orders")
    public ResponseEntity<ApiResponse<OrderDetailResponse>> getOrderById(@PathVariable Long orderId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        OrderDetailResponse order = orderService.getOrderDetailForCustomer(orderId, customerId);
        return ResponseEntity.ok(ApiResponse.success("Order fetched successfully", order));
    }

    @PutMapping("/{orderId}/cancel")
    @Operation(summary = "Cancel one of the authenticated customer's own orders, while it's still cancellable")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(
            @PathVariable Long orderId,
            @RequestParam(required = false) String reason) {

        Long customerId = SecurityUtils.getCurrentUserId();
        OrderResponse order = orderService.cancelOrderByCustomer(orderId, customerId, reason);
        return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully", order));
    }

    @GetMapping("/{orderId}/track")
    @Operation(summary = "Get shipment tracking status for one of the authenticated customer's own orders")
    public ResponseEntity<ApiResponse<OrderDetailResponse>> trackOrder(@PathVariable Long orderId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        OrderDetailResponse tracking = orderService.trackOrder(orderId, customerId);
        return ResponseEntity.ok(ApiResponse.success("Order tracking fetched successfully", tracking));
    }
}