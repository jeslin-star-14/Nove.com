package com.nove.controller.seller;

import com.nove.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/seller/profile")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller Profile", description = "Seller profile management endpoints")
public class SellerProfileController {

    @GetMapping("/current")
    public ResponseEntity<ApiResponse<?>> getCurrentProfile() {
        Map<String, Object> profile = new HashMap<>();
        profile.put("shopName", "Test Shop");
        profile.put("status", "PENDING_APPROVAL");
        profile.put("businessType", "INDIVIDUAL");
        
        return ResponseEntity.ok(ApiResponse.success("Profile fetched successfully", profile));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<?>> updateProfile(@RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updates));
    }
}
