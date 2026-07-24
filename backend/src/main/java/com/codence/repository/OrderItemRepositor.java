package com.cadence.repository;

import com.cadence.entity.OrderItem;
import com.cadence.entity.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Data access for {@link OrderItem} — the per-seller unit of a multi-vendor {@code Order}.
 * The primary read path for {@code SellerOrderController} and
 * {@code SellerAnalyticsController}, which must only ever see the calling seller's own items,
 * never a full cross-seller order.
 */
@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    Page<OrderItem> findByOrderIdAndSellerProfileId(Long orderId, Long sellerProfileId, Pageable pageable);

    Optional<OrderItem> findFirstByOrderIdAndSellerProfileId(Long orderId, Long sellerProfileId);

    @Query("SELECT DISTINCT oi.order FROM OrderItem oi WHERE oi.sellerProfile.id = :sellerId " +
           "AND (:status IS NULL OR oi.itemStatus = :status)")
    Page<com.cadence.entity.Order> findOrdersBySeller(
            @Param("sellerId") Long sellerId, @Param("status") OrderStatus status, Pageable pageable);

    List<OrderItem> findByOrderId(Long orderId);

    @Query("SELECT COALESCE(SUM(oi.subtotal), 0) FROM OrderItem oi WHERE oi.sellerProfile.id = :sellerId " +
           "AND oi.order.status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED') " +
           "AND oi.createdAt BETWEEN :start AND :end")
    BigDecimal sumRevenueBySellerBetween(
            @Param("sellerId") Long sellerId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT oi.product.id AS productId, oi.productName AS productName, SUM(oi.quantity) AS unitsSold " +
           "FROM OrderItem oi WHERE oi.sellerProfile.id = :sellerId " +
           "AND oi.createdAt BETWEEN :start AND :end " +
           "GROUP BY oi.product.id, oi.productName ORDER BY unitsSold DESC")
    List<Object[]> findTopSellingProductsBySeller(
            @Param("sellerId") Long sellerId, @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end, Pageable pageable);

    long countBySellerProfileIdAndItemStatus(Long sellerProfileId, OrderStatus status);
}