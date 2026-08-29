package com.nove.controller.customer;

import com.nove.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/customer/profile")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer Profile", description = "Customer profile management endpoints")
public class CustomerProfileController {

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getProfile() {
        Map<String, Object> profile = new HashMap<>();
        profile.put("firstName", "Customer");
        profile.put("lastName", "User");
        profile.put("email", "customer@example.com");
        
        return ResponseEntity.ok(ApiResponse.success("Profile fetched successfully", profile));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<?>> updateProfile(@RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updates));
    }
}
