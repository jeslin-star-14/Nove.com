package com.nove.repository;

import com.nove.entity.SubscriptionPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

/**
 * Data access for the {@link SubscriptionPlan} catalog, managed by
 * {@code AdminSubscriptionController} and read publicly by
 * {@code SellerSubscriptionController#getAvailablePlans}.
 */
@Repository
public interface SubscriptionPlanRepository extends JpaRepository<SubscriptionPlan, Long> {

    boolean existsByNameIgnoreCase(String name);

    List<SubscriptionPlan> findAllByActiveTrue();

    List<SubscriptionPlan> findByActiveTrueOrderByDisplayOrderAsc();

    @Query("SELECT COUNT(s) FROM SellerSubscription s WHERE s.plan.id = :planId AND s.status = 'ACTIVE'")
    long countActiveSubscribersForPlan(@Param("planId") Long planId);

    Optional<SubscriptionPlan> findByIdAndActiveTrue(Long id);
}