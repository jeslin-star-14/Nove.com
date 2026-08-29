package com.nove.repository;

import com.nove.entity.Product;
import com.nove.entity.enums.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Data access for {@link Product}, the catalog's central entity. {@link JpaSpecificationExecutor}
 * backs both the public {@code ProductController#getProducts} (category/price filters) and
 * {@code SellerProductController#getMyProducts} (status/search filters) via {@code FilterDto} —
 * every public-facing specification must additionally constrain
 * {@code status = ACTIVE AND sellerProfile.status = ACTIVE}, enforced in
 * {@code ProductServiceImpl}, not here.
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    @EntityGraph(attributePaths = {"sellerProfile", "subCategory", "subCategory.category"})
    Optional<Product> findBySlug(String slug);

    boolean existsBySlug(String slug);

    boolean existsBySku(String sku);

    @EntityGraph(attributePaths = {"sellerProfile", "subCategory", "subCategory.category"})
    Optional<Product> findById(Long id);

    @EntityGraph(attributePaths = {"sellerProfile", "subCategory", "subCategory.category"})
    Page<Product> findBySellerProfileIdAndStatus(Long sellerProfileId, ProductStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"sellerProfile", "subCategory", "subCategory.category"})
    Page<Product> findBySellerProfileId(Long sellerProfileId, Pageable pageable);

    @EntityGraph(attributePaths = {"sellerProfile", "subCategory", "subCategory.category"})
    Page<Product> findBySubCategoryIdAndStatus(Long subCategoryId, ProductStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"sellerProfile", "subCategory", "subCategory.category"})
    Page<Product> findByStatusOrderByCreatedAtDesc(ProductStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"sellerProfile", "subCategory", "subCategory.category"})
    Page<Product> findAll(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.status = 'ACTIVE' AND p.sellerProfile.status = 'ACTIVE' " +
           "AND p.subCategory.id = :subCategoryId AND p.id <> :excludeProductId")
    Page<Product> findRelatedProducts(
            @Param("subCategoryId") Long subCategoryId,
            @Param("excludeProductId") Long excludeProductId,
            Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.sellerProfile.id = :sellerId AND p.stockQuantity <= :threshold " +
           "AND p.status = 'ACTIVE'")
    Page<Product> findLowStockBySeller(
            @Param("sellerId") Long sellerId, @Param("threshold") int threshold, Pageable pageable);

    long countBySellerProfileIdAndStatus(Long sellerProfileId, ProductStatus status);

    long countByStatus(ProductStatus status);

    List<Product> findTop10BySellerProfileIdOrderByTotalSoldDesc(Long sellerProfileId);
}