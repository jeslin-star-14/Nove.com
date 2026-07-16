package com.cadence.controller.customer;

import com.cadence.dto.common.AddressDto;
import com.cadence.dto.request.AddressRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Saved shipping/billing address book for the authenticated customer, used at checkout so
 * repeat customers don't have to re-type an address every order.
 */
@RestController
@RequestMapping("/api/customer/addresses")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer - Addresses", description = "Authenticated customer's saved addresses")
public class CustomerAddressController {

    private final UserService userService;

    @GetMapping
    @Operation(summary = "List all saved addresses for the authenticated customer")
    public ResponseEntity<ApiResponse<List<AddressDto>>> getAddresses() {
        Long customerId = SecurityUtils.getCurrentUserId();
        List<AddressDto> addresses = userService.getAddresses(customerId);
        return ResponseEntity.ok(ApiResponse.success("Addresses fetched successfully", addresses));
    }

    @GetMapping("/{addressId}")
    @Operation(summary = "Get a single saved address by id")
    public ResponseEntity<ApiResponse<AddressDto>> getAddressById(@PathVariable Long addressId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        AddressDto address = userService.getAddressById(customerId, addressId);
        return ResponseEntity.ok(ApiResponse.success("Address fetched successfully", address));
    }

    @PostMapping
    @Operation(summary = "Add a new address to the authenticated customer's address book")
    public ResponseEntity<ApiResponse<AddressDto>> addAddress(
            @Valid @RequestBody AddressRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        AddressDto address = userService.addAddress(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Address added successfully", address));
    }

    @PutMapping("/{addressId}")
    @Operation(summary = "Update an existing saved address")
    public ResponseEntity<ApiResponse<AddressDto>> updateAddress(
            @PathVariable Long addressId,
            @Valid @RequestBody AddressRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        AddressDto address = userService.updateAddress(customerId, addressId, request);
        return ResponseEntity.ok(ApiResponse.success("Address updated successfully", address));
    }

    @PutMapping("/{addressId}/default")
    @Operation(summary = "Mark an address as the default, used to pre-fill checkout")
    public ResponseEntity<ApiResponse<AddressDto>> setDefaultAddress(@PathVariable Long addressId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        AddressDto address = userService.setDefaultAddress(customerId, addressId);
        return ResponseEntity.ok(ApiResponse.success("Default address updated successfully", address));
    }

    @DeleteMapping("/{addressId}")
    @Operation(summary = "Delete a saved address")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable Long addressId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        userService.deleteAddress(customerId, addressId);
        return ResponseEntity.ok(ApiResponse.success("Address deleted successfully", null));
    }
}