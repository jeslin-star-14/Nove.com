package com.cadence.repository;

import com.cadence.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Data access for a customer's singleton {@link Wishlist}, mirroring {@link CartRepository}'s
 * lazy-creation pattern in {@code WishlistServiceImpl}.
 */
@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    Optional<Wishlist> findByUserId(Long userId);

    @org.springframework.data.jpa.repository.Query(
            "SELECT COUNT(p) > 0 FROM Wishlist w JOIN w.products p WHERE w.user.id = :userId AND p.id = :productId")
    boolean existsByUserIdAndProductId(
            @org.springframework.data.repository.query.Param("userId") Long userId,
            @org.springframework.data.repository.query.Param("productId") Long productId);
}