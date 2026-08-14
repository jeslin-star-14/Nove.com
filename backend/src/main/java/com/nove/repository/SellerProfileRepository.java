package com.nove.repository;

import com.nove.entity.SellerProfile;
import com.nove.entity.enums.SellerStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Data access for {@link SellerProfile}. {@link #findByStatus} backs both
 * {@code AdminSellerController#getPendingSellers} and the public storefront's implicit
 * "active sellers only" visibility rule; {@link JpaSpecificationExecutor} backs
 * {@code AdminSellerController#getSellers}'s combined status/search filtering.
 */
@Repository
public interface SellerProfileRepository extends JpaRepository<SellerProfile, Long>, JpaSpecificationExecutor<SellerProfile> {

    Optional<SellerProfile> findByUserId(Long userId);

    Optional<SellerProfile> findByShopSlug(String shopSlug);

    boolean existsByShopSlug(String shopSlug);

    Page<SellerProfile> findByStatus(SellerStatus status, Pageable pageable);

    long countByStatus(SellerStatus status);

    long countByCreatedAtBetween(java.time.LocalDateTime start, java.time.LocalDateTime end);

    boolean existsByUserEmail(String email);
}