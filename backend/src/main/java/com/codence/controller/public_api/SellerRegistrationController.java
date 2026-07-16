package com.cadence.controller.public_api;

import com.cadence.dto.request.SellerRegisterRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.SellerProfileResponse;
import com.cadence.entity.enums.BusinessType;
import com.cadence.service.SellerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Public seller onboarding — the "become a seller" application flow, kept separate from
 * {@code AuthController} because it collects business-specific information (business type, GST/
 * tax id, storefront name) beyond a plain account signup.
 *
 * <p>A successful call here creates both a {@code User} (role {@code SELLER}) and a
 * {@code SellerProfile} in {@code PENDING_APPROVAL} status; the seller cannot list products or
 * receive orders until an administrator approves them via
 * {@code AdminSellerController#approveSeller}.</p>
 */
@RestController
@RequestMapping("/api/sellers")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
@Tag(name = "Seller Registration", description = "Public seller onboarding / application flow")
public class SellerRegistrationController {

    private final SellerService sellerService;

    @PostMapping("/register")
    @Operation(summary = "Submit a new seller application — creates the account in PENDING_APPROVAL status")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> registerSeller(
            @Valid @RequestBody SellerRegisterRequest request) {

        SellerProfileResponse seller = sellerService.registerSeller(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Application submitted successfully — you'll be notified once it's reviewed", seller));
    }

    @GetMapping("/check-email")
    @Operation(summary = "Check whether an email is already registered, used for inline signup-form validation")
    public ResponseEntity<ApiResponse<Boolean>> checkEmailAvailability(
            @RequestParam @NotBlank @Email String email) {

        boolean available = sellerService.isEmailAvailable(email);
        String message = available ? "Email is available" : "Email is already registered";
        return ResponseEntity.ok(ApiResponse.success(message, available));
    }

    @GetMapping("/business-types")
    @Operation(summary = "Get the list of valid business types for the seller application form")
    public ResponseEntity<ApiResponse<List<BusinessType>>> getBusinessTypes() {
        return ResponseEntity.ok(ApiResponse.success(
                "Business types fetched successfully", List.of(BusinessType.values())));
    }
}