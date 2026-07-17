package com.cadence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

/**
 * A long-lived refresh token issued at login, used by {@code AuthController#refreshToken} to
 * mint new short-lived access tokens without re-prompting for credentials. Expiry is governed by
 * {@code app.jwt.refresh-token-expiration}; {@link #revoked} is set on explicit logout
 * ({@code AuthController#logout}) so a stolen-but-not-yet-expired token can be invalidated
 * immediately rather than waiting out its natural lifetime.
 *
 * <p>Swept periodically by {@code TokenCleanupScheduler}, which deletes rows that are both
 * expired and revoked to keep this table from growing unbounded.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"user", "token"})
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "refresh_tokens", indexes = {
        @Index(name = "idx_refresh_tokens_token", columnList = "token", unique = true),
        @Index(name = "idx_refresh_tokens_user", columnList = "user_id")
})
public class RefreshToken extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, unique = true, length = 512)
    private String token;

    @Column(name = "expiry_date", nullable = false)
    private LocalDateTime expiryDate;

    @Column(nullable = false)
    @Builder.Default
    private boolean revoked = false;

    @Column(name = "device_info", length = 255)
    private String deviceInfo;
}