package com.cadence.controller.admin;

import com.cadence.dto.response.ApiResponse;
import com.cadence.entity.PlatformSettings;
import com.cadence.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Manages global, singleton platform configuration — commission rates, tax defaults, shipping
 * thresholds, maintenance mode, and similar values that apply across every seller and customer
 * rather than to one entity.
 *
 * <p>Unlike the other admin controllers this deals with a single record rather than a
 * collection, so there's no list/paging surface — only get and update. Changes here take effect
 * immediately platform-wide, so {@link AdminService} is expected to write an {@code AuditLog}
 * entry on every update.</p>
 */
@RestController
@RequestMapping("/api/admin/settings")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Settings", description = "Global platform configuration")
public class AdminSettingsController {

    private final AdminService adminService;

    @GetMapping
    @Operation(summary = "Get the current platform settings")
    public ResponseEntity<ApiResponse<PlatformSettings>> getSettings() {
        PlatformSettings settings = adminService.getPlatformSettings();
        return ResponseEntity.ok(ApiResponse.success("Platform settings fetched successfully", settings));
    }

    @PutMapping
    @Operation(summary = "Update platform settings — commission rate, tax defaults, shipping thresholds, etc.")
    public ResponseEntity<ApiResponse<PlatformSettings>> updateSettings(
            @Valid @RequestBody PlatformSettings settings) {

        PlatformSettings updated = adminService.updatePlatformSettings(settings);
        return ResponseEntity.ok(ApiResponse.success("Platform settings updated successfully", updated));
    }

    @PutMapping("/maintenance-mode")
    @Operation(summary = "Toggle platform-wide maintenance mode, blocking non-admin traffic")
    public ResponseEntity<ApiResponse<PlatformSettings>> toggleMaintenanceMode(
            @RequestParam boolean enabled) {

        PlatformSettings updated = adminService.setMaintenanceMode(enabled);
        return ResponseEntity.ok(ApiResponse.success(
                enabled ? "Maintenance mode enabled" : "Maintenance mode disabled", updated));
    }
}