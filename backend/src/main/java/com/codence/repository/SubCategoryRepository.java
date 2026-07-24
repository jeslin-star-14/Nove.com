package com.cadence.repository;

import com.cadence.entity.SubCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Data access for {@link SubCategory} — the taxonomy tier products are actually assigned to.
 * {@link #existsProductsForSubCategory} guards {@code AdminCategoryController#deleteSubCategory}
 * against orphaning listed products.
 */
@Repository
public interface SubCategoryRepository extends JpaRepository<SubCategory, Long> {

    Optional<SubCategory> findBySlug(String slug);

    boolean existsBySlug(String slug);

    List<SubCategory> findByCategoryIdOrderByDisplayOrderAsc(Long categoryId);

    List<SubCategory> findByCategoryIdAndActiveTrueOrderByDisplayOrderAsc(Long categoryId);

    @org.springframework.data.jpa.repository.Query(
            "SELECT COUNT(p) > 0 FROM Product p WHERE p.subCategory.id = :subCategoryId")
    boolean existsProductsForSubCategory(@org.springframework.data.repository.query.Param("subCategoryId") Long subCategoryId);
}