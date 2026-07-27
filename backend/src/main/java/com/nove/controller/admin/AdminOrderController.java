package com.cadence.controller.admin;

import com.cadence.dto.common.PagedResponse;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.OrderDetailResponse;
import com.cadence.dto.response.OrderSummaryResponse;
import com.cadence.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

/**
 * REST controller giving the Super Admin read-only visibility into the
 * complete platform order book across all sellers and customers.
 *
 * <p>Admins do not mutate order state directly — fulfilment actions
 * (accept, pack, ship, deliver) belong exclusively to the seller who
 * received the order. The admin surface here is for monitoring,
 * dispute resolution, and report-generation purposes only.
 *
 * <p>Base path: {@code /api/admin/orders}
 */
@RestController
@RequestMapping("/admin/orders")
@PreAuthorize("hasRole('SUPER_ADMIN')")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    /**
     * Returns a paginated, filterable view of all orders on the platform.
     *
     * @param page       zero-based page index
     * @param size       items per page (max 100)
     * @param status     optional filter by order status
     *                   (PENDING, CONFIRMED, PACKED, SHIPPED, DELIVERED, CANCELLED …)
     * @param sellerId   optional filter to orders belonging to a specific seller
     * @param customerId optional filter to orders placed by a specific customer
     * @param search     optional free-text search on order code or customer email
     * @param startDate  optional lower bound on order placement date (inclusive)
     * @param endDate    optional upper bound on order placement date (inclusive)
     * @param sort       sort field (default: {@code createdAt})
     * @param direction  {@code ASC} or {@code DESC} (default)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<OrderSummaryResponse>>> getAllOrders(
            @RequestParam(defaultValue = "0")          int       page,
            @RequestParam(defaultValue = "20")         int       size,
            @RequestParam(required = false)            String    status,
            @RequestParam(required = false)            String    sellerId,
            @RequestParam(required = false)            String    customerId,
            @RequestParam(required = false)            String    search,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "createdAt")  String    sort,
            @RequestParam(defaultValue = "DESC")       String    direction
    ) {
        PageRequest pageRequest = PageRequest.of(
                page,
                Math.min(size, 100),
                Sort.by(Sort.Direction.fromString(direction), sort)
        );
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Orders fetched successfully",
                        orderService.getAdminOrders(
                                status, sellerId, customerId, search,
                                startDate, endDate, pageRequest
                        )
                )
        );
    }

    /**
     * Returns the complete detail view of a single order including all
     * line items, seller info, delivery address, payment record, and
     * the full order-status timeline.
     *
     * @param id the order UUID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderDetailResponse>> getOrderById(
            @PathVariable String id
    ) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Order details fetched successfully",
                        orderService.getAdminOrderById(id)
                )
        );
    }
}