package com.cadence.repository;

import com.cadence.entity.Order;
import com.cadence.entity.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Data access for {@link Order}. {@link JpaSpecificationExecutor} backs
 * {@code AdminOrderController#getOrders}'s status/date-range/search filtering via
 * {@code FilterDto}. Seller-scoped reads ({@code SellerOrderController}) go through
 * {@link OrderItemRepository} instead, since a multi-vendor order must be filtered down to only
 * the calling seller's line items, not returned whole.
 */
@Repository
public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {

    Optional<Order> findByOrderNumber(String orderNumber);

    boolean existsByOrderNumber(String orderNumber);

    Page<Order> findByCustomerId(Long customerId, Pageable pageable);

    Page<Order> findByCustomerIdAndStatus(Long customerId, OrderStatus status, Pageable pageable);

    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    long countByStatus(OrderStatus status);

    long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status IN " +
           "('CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED') AND o.createdAt BETWEEN :start AND :end")
    BigDecimal sumRevenueBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status IN " +
           "('CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED')")
    BigDecimal sumTotalRevenue();
}