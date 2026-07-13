package com.cadence.controller.admin;

import com.cadence.dto.common.PagedResponse;
import com.cadence.dto.request.BlockCustomerRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.CustomerDetailResponse;
import com.cadence.dto.response.CustomerSummaryResponse;
import com.cadence.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for Super Admin customer management operations.
 *
 * <p>Provides read access to the complete customer registry and
 * moderation actions (block / unblock) without exposing sensitive
 * payment or order data through this surface — order history for a
 * specific customer is read via {@link AdminOrderController} with a
 * {@code customerId} filter.
 *
 * <p>Base path: {@code /api/admin/customers}
 */
@RestController
@RequestMapping("/admin/customers")
@PreAuthorize("hasRole('SUPER_ADMIN')")
@RequiredArgsConstructor
public class AdminCustomerController {

    private final UserService userService;

    /**
     * Returns a paginated list of all registered customers.
     *
     * @param page      zero-based page index
     * @param size      items per page (max 100)
     * @param search    free-text filter on name or email
     * @param status    optional account status filter (ACTIVE, BLOCKED, etc.)
     * @param sort      sort field; one of {@code fullName}, {@code email},
     *                  {@code createdAt} (default)
     * @param direction {@code ASC} or {@code DESC} (default)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<CustomerSummaryResponse>>> getAllCustomers(
            @RequestParam(defaultValue = "0")        int    page,
            @RequestParam(defaultValue = "15")       int    size,
            @RequestParam(required = false)          String search,
            @RequestParam(required = false)          String status,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "DESC")     String direction
    ) {
        PageRequest pageRequest = PageRequest.of(
                page,
                Math.min(size, 100),
                Sort.by(Sort.Direction.fromString(direction), sort)
        );
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customers fetched successfully",
                        userService.getAllCustomers(search, status, pageRequest)
                )
        );
    }

    /**
     * Returns the full profile of a single customer including account
     * status, email-verification state, registration date, and address
     * count. Does not include order history or payment details.
     *
     * @param id the user UUID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDetailResponse>> getCustomerById(
            @PathVariable String id
    ) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer details fetched successfully",
                        userService.getCustomerById(id)
                )
        );
    }

    /**
     * Blocks a customer account. The customer will be unable to log in
     * or place orders until the block is lifted. Existing active orders
     * are not cancelled automatically — admin must cancel separately if
     * required.
     *
     * @param id      the user UUID
     * @param request contains a mandatory block reason for audit logging
     */
    @PatchMapping("/{id}/block")
    public ResponseEntity<ApiResponse<CustomerDetailResponse>> blockCustomer(
            @PathVariable                  String               id,
            @Valid @RequestBody            BlockCustomerRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer blocked successfully",
                        userService.blockCustomer(id, request.getReason())
                )
        );
    }

    /**
     * Removes a block from a customer account, restoring full platform
     * access. The action and the admin who performed it are recorded in
     * the audit log.
     *
     * @param id the user UUID
     */
    @PatchMapping("/{id}/unblock")
    public ResponseEntity<ApiResponse<CustomerDetailResponse>> unblockCustomer(
            @PathVariable String id
    ) {
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer unblocked successfully",
                        userService.unblockCustomer(id)
                )
        );
    }
}