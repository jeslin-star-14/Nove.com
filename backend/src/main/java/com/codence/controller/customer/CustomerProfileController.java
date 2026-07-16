package com.cadence.controller.customer;

import com.cadence.dto.request.ChangePasswordRequest;
import com.cadence.dto.request.UpdateProfileRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.UserResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Self-service profile management for the authenticated customer — viewing and editing their
 * own profile, changing their password, and closing their own account.
 *
 * <p>Every method resolves the target user from the current JWT principal via
 * {@link SecurityUtils#getCurrentUserId()} rather than a path variable, so a customer can never
 * read or modify another user's profile regardless of what id they might guess or supply.</p>
 */
@RestController
@RequestMapping("/api/customer/profile")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer - Profile", description = "Authenticated customer's own profile management")
public class CustomerProfileController {

    private final UserService userService;

    @GetMapping
    @Operation(summary = "Get the authenticated customer's profile")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile() {
        Long customerId = SecurityUtils.getCurrentUserId();
        UserResponse profile = userService.getUserById(customerId);
        return ResponseEntity.ok(ApiResponse.success("Profile fetched successfully", profile));
    }

    @PutMapping
    @Operation(summary = "Update the authenticated customer's name, phone, avatar and other profile fields")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        UserResponse updated = userService.updateProfile(customerId, request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    @PutMapping("/password")
    @Operation(summary = "Change the authenticated customer's password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        userService.changePassword(customerId, request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", null));
    }

    @DeleteMapping
    @Operation(summary = "Deactivate the authenticated customer's own account")
    public ResponseEntity<ApiResponse<Void>> deleteAccount() {
        Long customerId = SecurityUtils.getCurrentUserId();
        userService.deactivateAccount(customerId);
        return ResponseEntity.ok(ApiResponse.success("Account deactivated successfully", null));
    }
}