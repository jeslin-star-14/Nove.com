package com.cadence.controller.public_api;

import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.dto.response.SellerProfileResponse;
import com.cadence.service.ProductService;
import com.cadence.service.SellerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Public seller storefront pages — the "shop" view a customer lands on when they click through
 * from a product to its seller (e.g. {@code /shops/urban-threads}), distinct from
 * {@code SellerProfileController} which manages a seller's own private account settings.
 *
 * <p>Only {@code ACTIVE} sellers are resolvable here — a suspended or pending seller's shop page
 * should 404 rather than reveal that the account exists in a non-active state.</p>
 */
@RestController
@RequestMapping("/api/shops")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
@Tag(name = "Shops", description = "Public seller storefront pages")
public class ShopController {

    private final SellerService sellerService;
    private final ProductService productService;

    @GetMapping("/{sellerId}")
    @Operation(summary = "Get a seller's public storefront profile — brand info, ratings, join date")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> getShopById(@PathVariable Long sellerId) {
        SellerProfileResponse shop = sellerService.getPublicSellerProfile(sellerId);
        return ResponseEntity.ok(ApiResponse.success("Shop fetched successfully", shop));
    }

    @GetMapping("/slug/{shopSlug}")
    @Operation(summary = "Get a seller's public storefront profile by its SEO-friendly shop slug")
    public ResponseEntity<ApiResponse<SellerProfileResponse>> getShopBySlug(@PathVariable String shopSlug) {
        SellerProfileResponse shop = sellerService.getPublicSellerProfileBySlug(shopSlug);
        return ResponseEntity.ok(ApiResponse.success("Shop fetched successfully", shop));
    }

    @GetMapping("/{sellerId}/products")
    @Operation(summary = "List a seller's active products, as shown on their public storefront")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getShopProducts(
            @PathVariable Long sellerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction sortDir) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sortBy));
        PagedResponse<ProductResponse> products = productService.getProductsBySellerId(sellerId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Shop products fetched successfully", products));
    }
}