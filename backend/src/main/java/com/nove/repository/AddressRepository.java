package com.nove.repository;

import com.nove.entity.Address;
import com.nove.entity.User;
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

    List<Address> findByUser(User user);

    List<Address> findByUserIdOrderByIsDefaultDescCreatedAtDesc(Long userId);

    Optional<Address> findByIdAndUserId(Long id, Long userId);

    Optional<Address> findByUserAndIsDefaultTrue(User user);

    Optional<Address> findByUserIdAndIsDefaultTrue(Long userId);

    long countByUserId(Long userId);
}