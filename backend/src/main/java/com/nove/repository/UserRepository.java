package com.nove.repository;

import com.nove.entity.User;
import com.nove.entity.enums.Role;
import com.nove.entity.enums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Data access for {@link User} — the single authentication identity shared by admins, sellers
 * and customers. {@link #findByEmail} backs {@code CustomUserDetailsService} on every login;
 * {@link JpaSpecificationExecutor} backs {@code AdminCustomerController#getCustomers}' combined
 * status/search filtering via {@code FilterDto}.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByEmailAndRole(String email, Role role);

    Optional<User> findByIdAndRole(Long id, Role role);

    Page<User> findByRole(Role role, Pageable pageable);

    long countByRole(Role role);

    long countByRoleAndStatus(Role role, UserStatus status);

    long countByRoleAndCreatedAtBetween(Role role, LocalDateTime start, LocalDateTime end);

    @Modifying
    @Query("UPDATE User u SET u.lastLoginAt = :loginAt WHERE u.id = :userId")
    void updateLastLoginAt(@Param("userId") Long userId, @Param("loginAt") LocalDateTime loginAt);
}