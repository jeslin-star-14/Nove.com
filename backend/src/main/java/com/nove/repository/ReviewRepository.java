package com.nove.repository;

import com.nove.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

/**
 * Data access for {@link Review}. {@link #existsByCustomerIdAndProductId} enforces the
 * one-review-per-customer-per-product rule referenced in the entity's class-level contract.
 */
@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByProductId(Long productId);

    Page<Review> findByProductIdOrderByCreatedAtDesc(Long productId, Pageable pageable);

    Page<Review> findByCustomerIdOrderByCreatedAtDesc(Long customerId, Pageable pageable);

    boolean existsByCustomerIdAndProductId(Long customerId, Long productId);

    boolean existsByCustomerIdAndOrderIdAndProductId(Long customerId, Long orderId, Long productId);

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Review r WHERE r.product.id = :productId")
    BigDecimal calculateAverageRatingForProduct(@Param("productId") Long productId);

    long countByProductId(Long productId);

    @Query("SELECT COALESCE(AVG(r.rating), 0) FROM Review r WHERE r.product.sellerProfile.id = :sellerId")
    BigDecimal calculateAverageRatingForSeller(@Param("sellerId") Long sellerId);

    long countByProductSellerProfileId(Long sellerId);
}