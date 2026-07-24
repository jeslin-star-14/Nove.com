package com.cadence.repository;

import com.cadence.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Data access for a customer's singleton {@link Cart}. {@code CartServiceImpl} calls
 * {@link #findByUserId} first and creates a new cart on the fly if none exists yet, so
 * a customer never needs an explicit "create cart" step before adding their first item.
 */
@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {

    Optional<Cart> findByUserId(Long userId);
}