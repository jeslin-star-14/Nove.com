package com.cadence.controller.admin;

import com.cadence.dto.request.CategoryRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.CategoryResponse;
import com.cadence.service.CategoryService;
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
 * Full CRUD management of the product category taxonomy (categories and their sub-categories)
 * shown to customers on the storefront and to sellers when listing products.
 *
 * <p>Deletion is guarded in {@link CategoryService}: a category or sub-category that still has
 * products assigned to it should be rejected with a {@code BusinessException} rather than
 * silently orphaning those products — this controller simply surfaces whatever the service
 * layer decides.</p>
 */
@RestController
@RequestMapping("/api/admin/categories")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Categories", description = "Product category and sub-category management")
public class AdminCategoryController {

    private final CategoryService categoryService;

    @GetMapping
    @Operation(summary = "List all categories with their nested sub-categories")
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

    @PostMapping
    @Operation(summary = "Create a new top-level category")
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(@Valid @RequestBody CategoryRequest request) {
        CategoryResponse category = categoryService.createCategory(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Category created successfully", category));
    }

    @PutMapping("/{categoryId}")
    @Operation(summary = "Update an existing category's name, slug, image or display order")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @PathVariable Long categoryId,
            @Valid @RequestBody CategoryRequest request) {

        CategoryResponse category = categoryService.updateCategory(categoryId, request);
        return ResponseEntity.ok(ApiResponse.success("Category updated successfully", category));
    }

    @DeleteMapping("/{categoryId}")
    @Operation(summary = "Delete a category — rejected if products or sub-categories are still assigned to it")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long categoryId) {
        categoryService.deleteCategory(categoryId);
        return ResponseEntity.ok(ApiResponse.success("Category deleted successfully", null));
    }

    @PostMapping("/{categoryId}/subcategories")
    @Operation(summary = "Create a new sub-category under an existing category")
    public ResponseEntity<ApiResponse<CategoryResponse>> createSubCategory(
            @PathVariable Long categoryId,
            @Valid @RequestBody CategoryRequest request) {

        CategoryResponse subCategory = categoryService.createSubCategory(categoryId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Sub-category created successfully", subCategory));
    }

    @PutMapping("/subcategories/{subCategoryId}")
    @Operation(summary = "Update an existing sub-category")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateSubCategory(
            @PathVariable Long subCategoryId,
            @Valid @RequestBody CategoryRequest request) {

        CategoryResponse subCategory = categoryService.updateSubCategory(subCategoryId, request);
        return ResponseEntity.ok(ApiResponse.success("Sub-category updated successfully", subCategory));
    }

    @DeleteMapping("/subcategories/{subCategoryId}")
    @Operation(summary = "Delete a sub-category — rejected if products are still assigned to it")
    public ResponseEntity<ApiResponse<Void>> deleteSubCategory(@PathVariable Long subCategoryId) {
        categoryService.deleteSubCategory(subCategoryId);
        return ResponseEntity.ok(ApiResponse.success("Sub-category deleted successfully", null));
    }
}