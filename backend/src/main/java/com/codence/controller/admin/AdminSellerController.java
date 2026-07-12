package com.cadence.controller.admin;

import com.cadence.dto.common.PagedResponse;
import com.cadence.dto.request.RejectSellerRequest;
import com.cadence.dto.request.BlockSellerRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.SellerProfileResponse;
import com.cadence.dto.response.SellerSummaryResponse;
import com.cadence.service.SellerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for Super Admin seller management operations.
 *
 * <p>Covers the complete seller lifecycle as mandated by the platform
 * requirements:
 * <ul>
 *   <li>List all sellers with status filtering and pagination</li>
 *   <li>View full seller detail (personal info, business info, bank
 *       details, uploaded KYC documents)</li>
 *   <li>Approve / Reject pending registration applications</li>
 *   <li>Block / Suspend / Reactivate approved sellers</li>
 * </ul>
 *
 * <p>Base path: {@code /api/admin/sellers}
 */
@RestController
@RequestMapping("/admin/sellers")
@PreAuthorize("hasRole('SUPER_ADMIN')")
@RequiredArgsConstructor
public class AdminSellerController {

    private final SellerService sellerService;

    /**
     * Returns a paginated, filterable list of all sellers on the platform.
     *
     * @param page    zero-based page index (default 0)
     * @param size    number of items per page (default 15, max 100)
     * @param status  optional status filter: PENDING_APPROVAL, ACTIVE, BLOCKED, SUSPENDED, REJECTED
     * @param search  optional free-text search against shop name, owner name, or email
     * @param sort    sort field (default: createdAt)
     * @param direction ASC or DESC (default: DESC)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<SellerSummaryResponse>>> getAllSellers(
        @RequestParam(defaultValue = "0")   int page,
        @RequestParam(defaultValue = "15")  int size,
        @RequestParam(required = false)     String status,
        @RequestParam(required = false)     String search,
        @RequestParam(defaultValue = "createdAt") String sort,
        @RequestParam(defaultValue = "DESC")      String direction
    ) {
        PageRequest pageRequest = PageRequest.of(
            page,
            Math.min(size, 100),
            Sort.by(Sort.Direction.fromString(direction), sort)
        );
        return ResponseEntity.ok(
            ApiResponse.success(
                "Sellers fetched successfully",
                sellerService.getAllSellers(status, search, pageRequest)
            )
        );
    }

    /**
     * Returns the full seller profile for a single seller, including
     * business details, bank info, and signed S3 URLs for KYC documents.
     *
     * @param id the seller profile UUID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> getSellerById(
        @PathVariable String id
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Seller details fetched successfully",
                sellerService.getSellerById(id)
            )
        );
    }

    /**
     * Approves a PENDING_APPROVAL seller registration.
     * Transitions the seller's status to ACTIVE and dispatches an
     * approval notification email.
     *
     * @param id the seller profile UUID
     */
    @PatchMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> approveSeller(
        @PathVariable String id
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Seller approved successfully",
                sellerService.approveSeller(id)
            )
        );
    }

    /**
     * Rejects a PENDING_APPROVAL seller registration with a mandatory
     * rejection reason that is included in the notification email sent
     * to the applicant.
     *
     * @param id      the seller profile UUID
     * @param request contains the rejection reason (required, max 1000 chars)
     */
    @PatchMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> rejectSeller(
        @PathVariable String id,
        @Valid @RequestBody RejectSellerRequest request
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Seller rejected",
                sellerService.rejectSeller(id, request.getReason())
            )
        );
    }

    /**
     * Permanently blocks an ACTIVE seller.
     * All the seller's product listings are immediately made unavailable
     * to customers and the seller's login access is revoked.
     *
     * @param id      the seller profile UUID
     * @param request contains the block reason (required)
     */
    @PatchMapping("/{id}/block")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> blockSeller(
        @PathVariable String id,
        @Valid @RequestBody BlockSellerRequest request
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Seller blocked successfully",
                sellerService.blockSeller(id, request.getReason())
            )
        );
    }

    /**
     * Temporarily suspends an ACTIVE seller.
     * Suspension is reversible — use {@code /reactivate} to restore
     * access. Products remain hidden while suspended.
     *
     * @param id      the seller profile UUID
     * @param request contains the suspension reason (required)
     */
    @PatchMapping("/{id}/suspend")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> suspendSeller(
        @PathVariable String id,
        @Valid @RequestBody BlockSellerRequest request
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Seller suspended",
                sellerService.suspendSeller(id, request.getReason())
            )
        );
    }

    /**
     * Reactivates a BLOCKED or SUSPENDED seller, restoring their login
     * access and making their active product listings visible again.
     * Used after manual payment confirmation for subscription-blocked sellers.
     *
     * @param id the seller profile UUID
     */
    @PatchMapping("/{id}/reactivate")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> reactivateSeller(
        @PathVariable String id
    ) {
        return ResponseEntity.ok(
            ApiResponse.success(
                "Seller reactivated successfully",
                sellerService.reactivateSeller(id)
            )
        );
    }
}