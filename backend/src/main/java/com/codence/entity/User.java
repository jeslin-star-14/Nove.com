package com.cadence.entity;

import com.cadence.entity.enums.Role;
import com.cadence.entity.enums.UserStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * The single authentication identity for every account type in Cadence — administrators,
 * sellers and customers alike — distinguished by {@link #role}. A {@code SELLER} user owns
 * exactly one {@link SellerProfile} holding their business-specific data; a {@code CUSTOMER}
 * user owns exactly one {@link Cart} and {@link Wishlist}. Password is always stored as a
 * BCrypt hash (see {@code SecurityConfig#passwordEncoder}), never in plain text.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = "password")
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email", unique = true),
        @Index(name = "idx_users_role_status", columnList = "role, status")
})
public class User extends BaseEntity {

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(length = 20)
    private String phone;

    @Column(name = "avatar_url")
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private UserStatus status = UserStatus.PENDING_VERIFICATION;

    @Column(name = "email_verified", nullable = false)
    @Builder.Default
    private boolean emailVerified = false;

    @Column(name = "last_login_at")
    private java.time.LocalDateTime lastLoginAt;

    /** Populated only when {@link #status} is {@code SUSPENDED} or {@code DEACTIVATED}, for support/audit visibility. */
    @Column(name = "status_reason", length = 500)
    private String statusReason;
}