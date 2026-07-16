package com.cadence.controller.admin;

import com.cadence.dto.request.BannerRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.BannerResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.service.BannerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Manages homepage and promotional banners shown on the public storefront (hero carousel,
 * category takeovers, sale campaigns).
 *
 * <p>Banner creation/update accepts the banner image as a {@code multipart/form-data} upload
 * alongside the JSON metadata, consistent with how product images are handled — the image is
 * pushed to S3 via {@code FileStorageService} before the {@code Banner} entity is persisted.</p>
 */
@RestController
@RequestMapping("/api/admin/banners")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Banners", description = "Homepage and promotional banner management")
public class AdminBannerController {

    private final BannerService bannerService;

    @GetMapping
    @Operation(summary = "List all banners, most recently created first")
    public ResponseEntity<ApiResponse<PagedResponse<BannerResponse>>> getBanners(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<BannerResponse> banners = bannerService.getAllBanners(pageable);
        return ResponseEntity.ok(ApiResponse.success("Banners fetched successfully", banners));
    }

    @GetMapping("/{bannerId}")
    @Operation(summary = "Get a single banner by id")
    public ResponseEntity<ApiResponse<BannerResponse>> getBannerById(@PathVariable Long bannerId) {
        BannerResponse banner = bannerService.getBannerById(bannerId);
        return ResponseEntity.ok(ApiResponse.success("Banner fetched successfully", banner));
    }

    @PostMapping(consumes = {"multipart/form-data"})
    @Operation(summary = "Create a new banner with its image, target link and active display window")
    public ResponseEntity<ApiResponse<BannerResponse>> createBanner(
            @Valid @RequestPart("banner") BannerRequest request,
            @RequestPart("image") MultipartFile image) {

        BannerResponse banner = bannerService.createBanner(request, image);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Banner created successfully", banner));
    }

    @PutMapping(value = "/{bannerId}", consumes = {"multipart/form-data"})
    @Operation(summary = "Update an existing banner; image is optional — omit to keep the current one")
    public ResponseEntity<ApiResponse<BannerResponse>> updateBanner(
            @PathVariable Long bannerId,
            @Valid @RequestPart("banner") BannerRequest request,
            @RequestPart(value = "image", required = false) MultipartFile image) {

        BannerResponse banner = bannerService.updateBanner(bannerId, request, image);
        return ResponseEntity.ok(ApiResponse.success("Banner updated successfully", banner));
    }

    @PatchMapping("/{bannerId}/toggle-status")
    @Operation(summary = "Toggle a banner between active and inactive without a full update")
    public ResponseEntity<ApiResponse<BannerResponse>> toggleBannerStatus(@PathVariable Long bannerId) {
        BannerResponse banner = bannerService.toggleBannerStatus(bannerId);
        return ResponseEntity.ok(ApiResponse.success("Banner status updated successfully", banner));
    }

    @DeleteMapping("/{bannerId}")
    @Operation(summary = "Delete a banner and its associated image")
    public ResponseEntity<ApiResponse<Void>> deleteBanner(@PathVariable Long bannerId) {
        bannerService.deleteBanner(bannerId);
        return ResponseEntity.ok(ApiResponse.success("Banner deleted successfully", null));
    }
}