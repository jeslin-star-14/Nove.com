package com.cadence.repository;

import com.cadence.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Data access for a customer's saved {@link Address} book, backing
 * {@code CustomerAddressController}. {@link #findByUserIdAndIsDefaultTrue} lets
 * {@code CheckoutController} pre-fill the default address without the frontend having to
 * fetch and scan the full list itself.
 */
@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {

    List<Address> findByUserIdOrderByIsDefaultDescCreatedAtDesc(Long userId);

    Optional<Address> findByIdAndUserId(Long id, Long userId);

    Optional<Address> findByUserIdAndIsDefaultTrue(Long userId);

    long countByUserId(Long userId);
}