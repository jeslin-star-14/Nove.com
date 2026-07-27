package com.cadence.controller.public_api;

import com.cadence.dto.common.FilterDto;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.dto.response.SellerProfileResponse;
import com.cadence.service.SearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Cross-catalog search — free-text product search with optional filters, shop search, and
 * autocomplete suggestions for the storefront's search bar.
 *
 * <p>Delegates the actual ranking/matching strategy entirely to {@link SearchService}, which is
 * free to be backed by a plain SQL {@code ILIKE} query today and swapped for a dedicated search
 * engine (Elasticsearch/OpenSearch/Meilisearch) later without this controller's contract
 * changing.</p>
 */
@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
@Tag(name = "Search", description = "Product and shop search, plus autocomplete suggestions")
public class SearchController {

    private final SearchService searchService;

    @GetMapping("/products")
    @Operation(summary = "Search products by keyword, with optional category and price-range filters")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> searchProducts(
            @RequestParam @NotBlank String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        FilterDto filter = FilterDto.builder()
                .search(q)
                .categoryId(categoryId)
                .minPrice(minPrice)
                .maxPrice(maxPrice)
                .build();

        PagedResponse<ProductResponse> results = searchService.searchProducts(filter, pageable);
        return ResponseEntity.ok(ApiResponse.success("Search results fetched successfully", results));
    }

    @GetMapping("/shops")
    @Operation(summary = "Search active sellers/shops by name or brand keyword")
    public ResponseEntity<ApiResponse<PagedResponse<SellerProfileResponse>>> searchShops(
            @RequestParam @NotBlank String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        PagedResponse<SellerProfileResponse> results = searchService.searchShops(q, pageable);
        return ResponseEntity.ok(ApiResponse.success("Shop search results fetched successfully", results));
    }

    @GetMapping("/suggestions")
    @Operation(summary = "Get lightweight autocomplete suggestions for the search bar as the user types")
    public ResponseEntity<ApiResponse<List<String>>> getSuggestions(
            @RequestParam @NotBlank String q,
            @RequestParam(defaultValue = "8") int limit) {

        List<String> suggestions = searchService.getSuggestions(q, limit);
        return ResponseEntity.ok(ApiResponse.success("Suggestions fetched successfully", suggestions));
    }
}