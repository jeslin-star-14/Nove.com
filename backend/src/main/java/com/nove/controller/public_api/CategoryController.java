package com.cadence.controller.public_api;

import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.CategoryResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.service.CategoryService;
import com.cadence.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Public read-only access to the category taxonomy — powers the storefront's navigation menu,
 * category landing pages, and category-scoped product listings.
 *
 * <p>This is the customer-facing counterpart to {@code AdminCategoryController}: read-only here,
 * full CRUD there. Results are cached ({@code CacheConfig}'s {@code categories} cache) since the
 * taxonomy changes far less often than it's read.</p>
 */
@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
@Tag(name = "Categories", description = "Public category browsing")
public class CategoryController {

    private final CategoryService categoryService;
    private final ProductService productService;

    @GetMapping
    @Operation(summary = "List all categories with their nested sub-categories, for the navigation menu")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {
        List<CategoryResponse> categories = categoryService.getAllCategoriesWithSubCategories();
        return ResponseEntity.ok(ApiResponse.success("Categories fetched successfully", categories));
    }

    @GetMapping("/{categoryId}")
    @Operation(summary = "Get a single category by id, including its sub-categories")
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryById(@PathVariable Long categoryId) {
        CategoryResponse category = categoryService.getCategoryById(categoryId);
        return ResponseEntity.ok(ApiResponse.success("Category fetched successfully", category));
    }

    @GetMapping("/slug/{slug}")
    @Operation(summary = "Get a single category by its SEO-friendly slug")
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryBySlug(@PathVariable String slug) {
        CategoryResponse category = categoryService.getCategoryBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success("Category fetched successfully", category));
    }

    @GetMapping("/{categoryId}/products")
    @Operation(summary = "List active products belonging to a category, across all sellers")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getCategoryProducts(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction sortDir) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sortBy));
        PagedResponse<ProductResponse> products = productService.getProductsByCategoryId(categoryId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Category products fetched successfully", products));
    }
}