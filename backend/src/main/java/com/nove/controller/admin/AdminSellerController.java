package com.nove.controller.admin;

import com.nove.dto.request.RejectSellerRequest;
import com.nove.dto.response.ApiResponse;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.SellerProfileResponse;
import com.nove.dto.response.SellerSummaryResponse;
import com.nove.service.SellerService;
import com.nove.entity.enums.SellerStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/sellers")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminSellerController {

    private final SellerService sellerService;

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<SellerSummaryResponse>>> getSellers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        var response = status == null
                ? sellerService.getAllSellers(page, size)
                : sellerService.getAllSellersByStatus(SellerStatus.valueOf(status), PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("Sellers fetched successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> getSeller(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Seller fetched successfully", sellerService.getSellerById(id)));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> approve(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Seller approved successfully", sellerService.approveSeller(id)));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> reject(
            @PathVariable Long id, @Valid @RequestBody RejectSellerRequest request) {
        sellerService.rejectSeller(id, request);
        return ResponseEntity.ok(ApiResponse.success("Seller rejected successfully", sellerService.getSellerById(id)));
    }
}