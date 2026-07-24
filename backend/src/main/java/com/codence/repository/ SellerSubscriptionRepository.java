package com.cadence.repository;

import com.cadence.entity.SellerSubscription;
import com.cadence.entity.enums.SubscriptionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Data access for {@link SellerSubscription} — one row per billing period, per the class-level
 * note on the entity itself. {@link #findActiveExpiringBefore} backs
 * {@code SubscriptionScheduler}'s daily sweep for renewal reminders and expiry transitions.
 */
@Repository
public interface SellerSubscriptionRepository extends JpaRepository<SellerSubscription, Long> {

    Optional<SellerSubscription> findFirstBySellerProfileIdAndStatusOrderByCreatedAtDesc(
            Long sellerProfileId, SubscriptionStatus status);

    Page<SellerSubscription> findBySellerProfileIdOrderByCreatedAtDesc(Long sellerProfileId, Pageable pageable);

    Page<SellerSubscription> findByStatus(SubscriptionStatus status, Pageable pageable);

    @Query("SELECT s FROM SellerSubscription s WHERE s.status = 'ACTIVE' AND s.endDate <= :date")
    List<SellerSubscription> findActiveExpiringBefore(@Param("date") LocalDate date);

    @Query("SELECT s FROM SellerSubscription s WHERE s.status = 'ACTIVE' " +
           "AND s.endDate = :reminderDate AND s.autoRenew = false")
    List<SellerSubscription> findActiveEndingOnExactDate(@Param("reminderDate") LocalDate reminderDate);

    long countByStatus(SubscriptionStatus status);
}