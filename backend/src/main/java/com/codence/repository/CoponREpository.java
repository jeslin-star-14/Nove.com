package com.cadence.repository;

import com.cadence.entity.Coupon;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Data access for {@link Coupon}. {@link #findValidByCode} is the single query
 * {@code CheckoutController#getCheckoutSummary} relies on to both look up and validate a coupon
 * (active, within its date window) in one round trip, rather than fetching then checking in
 * application code.
 */
@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {

    Optional<Coupon> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);

    @Query("SELECT c FROM Coupon c WHERE UPPER(c.code) = UPPER(:code) AND c.active = true " +
           "AND c.validFrom <= :now AND c.validTo >= :now " +
           "AND (c.usageLimit IS NULL OR c.usedCount < c.usageLimit)")
    Optional<Coupon> findValidByCode(@Param("code") String code, @Param("now") LocalDateTime now);

    Page<Coupon> findBySellerProfileId(Long sellerProfileId, Pageable pageable);

    Page<Coupon> findBySellerProfileIdIsNull(Pageable pageable);

    long countBySellerProfileIdAndActiveTrue(Long sellerProfileId);
}