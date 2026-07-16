package com.cadence.controller.seller;

import com.cadence.dto.request.ChangePasswordRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.SellerProfileResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.SellerService;
import com.cadence.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Self-service business profile management for the authenticated seller — storefront branding,
 * business/KYC documents, payout bank details, and account password.
 *
 * <p>Distinct from the public-facing {@code ShopController}: this controller edits the profile
 * and exposes private fields (bank details, uploaded documents); {@code ShopController} only
 * ever returns the subset of fields safe to show customers.</p>
 */
@RestController
@RequestMapping("/api/seller/profile")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller - Profile", description = "Authenticated seller's own business profile management")
public class SellerProfileController {

    private final SellerService sellerService;
    private final UserService userService;

    @GetMapping
    @Operation(summary = "Get the authenticated seller's full business profile")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> getProfile() {
        Long sellerId = SecurityUtils.getCurrentUserId();
        SellerProfileResponse profile = sellerService.getOwnSellerProfile(sellerId);
        return ResponseEntity.ok(ApiResponse.success("Profile fetched successfully", profile));
    }

    @PutMapping
    @Operation(summary = "Update storefront branding — shop name, description, logo/banner, contact details")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> updateProfile(
            @Valid @RequestBody com.cadence.dto.request.SellerRegisterRequest request) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        SellerProfileResponse profile = sellerService.updateSellerProfile(sellerId, request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", profile));
    }

    @PutMapping("/password")
    @Operation(summary = "Change the authenticated seller's account password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        userService.changePassword(sellerId, request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", null));
    }

    @PostMapping(value = "/documents", consumes = {"multipart/form-data"})
    @Operation(summary = "Upload business/KYC documents (registration certificate, tax id proof, etc.)")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> uploadDocuments(
            @RequestPart("documents") List<MultipartFile> documents) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        SellerProfileResponse profile = sellerService.uploadBusinessDocuments(sellerId, documents);
        return ResponseEntity.ok(ApiResponse.success("Documents uploaded successfully — pending review", profile));
    }

    @PutMapping("/bank-details")
    @Operation(summary = "Update payout bank account details")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> updateBankDetails(
            @RequestParam String accountHolderName,
            @RequestParam String accountNumber,
            @RequestParam String ifscCode,
            @RequestParam String bankName) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        SellerProfileResponse profile = sellerService.updateBankDetails(
                sellerId, accountHolderName, accountNumber, ifscCode, bankName);
        return ResponseEntity.ok(ApiResponse.success("Bank details updated successfully", profile));
    }
}