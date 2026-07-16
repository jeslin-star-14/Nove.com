package com.cadence.controller.seller;

import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.OrderDetailResponse;
import com.cadence.dto.response.OrderResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.entity.enums.OrderStatus;
import com.cadence.security.SecurityUtils;
import com.cadence.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Order fulfillment for the authenticated seller — viewing orders containing their products and
 * progressing them through processing, shipping and delivery.
 *
 * <p>Because Cadence is multi-vendor, a single customer {@code Order} can span multiple sellers;
 * {@link OrderService} is expected to scope every result to only the {@code OrderItem}s and
 * fulfillment status belonging to the authenticated seller, never the full order across other
 * sellers' items.</p>
 */
@RestController
@RequestMapping("/api/seller/orders")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller - Orders", description = "Authenticated seller's order fulfillment")
public class SellerOrderController {

    private final OrderService orderService;

    @GetMapping
    @Operation(summary = "List orders containing the seller's products, optionally filtered by fulfillment status")
    public ResponseEntity<ApiResponse<PagedResponse<OrderResponse>>> getMyOrders(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction sortDir) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sortBy));
        PagedResponse<OrderResponse> orders = orderService.getOrdersBySellerId(sellerId, status, pageable);
        return ResponseEntity.ok(ApiResponse.success("Orders fetched successfully", orders));
    }

    @GetMapping("/{orderId}")
    @Operation(summary = "Get order detail scoped to the seller's own line items within that order")
    public ResponseEntity<ApiResponse<OrderDetailResponse>> getOrderById(@PathVariable Long orderId) {
        Long sellerId = SecurityUtils.getCurrentUserId();
        OrderDetailResponse order = orderService.getOrderDetailForSeller(orderId, sellerId);
        return ResponseEntity.ok(ApiResponse.success("Order fetched successfully", order));
    }

    @PutMapping("/{orderId}/status")
    @Operation(summary = "Update fulfillment status for the seller's items in this order (e.g. PROCESSING)")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam @NotNull OrderStatus status) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        OrderResponse order = orderService.updateOrderStatusBySeller(orderId, sellerId, status);
        return ResponseEntity.ok(ApiResponse.success("Order status updated successfully", order));
    }

    @PutMapping("/{orderId}/ship")
    @Operation(summary = "Mark the seller's items as shipped and attach carrier tracking details")
    public ResponseEntity<ApiResponse<OrderResponse>> shipOrder(
            @PathVariable Long orderId,
            @RequestParam @NotBlank String carrier,
            @RequestParam @NotBlank String trackingNumber) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        OrderResponse order = orderService.shipOrder(orderId, sellerId, carrier, trackingNumber);
        return ResponseEntity.ok(ApiResponse.success("Order marked as shipped successfully", order));
    }
}