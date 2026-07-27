package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * Category view with its nested sub-categories, returned by both the public
 * {@code CategoryController} and the admin {@code AdminCategoryController}. A sub-category on
 * its own (e.g. the result of {@code updateSubCategory}) is represented as one of these with
 * {@link #subCategories} left empty and {@link #parentCategoryId} populated instead.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryResponse {

    private Long id;
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private Integer displayOrder;
    private boolean active;

    /** Populated only when this response represents a sub-category. */
    private Long parentCategoryId;

    @Builder.Default
    private List<CategoryResponse> subCategories = new ArrayList<>();
}