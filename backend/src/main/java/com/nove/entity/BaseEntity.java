package com.cadence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * Mapped superclass providing a surrogate primary key and full audit trail
 * (created/modified timestamps and actor) to every persistent entity in Cadence.
 *
 * <p>Auditing is wired through {@code JpaAuditingConfig}'s {@code auditorProvider} bean, which
 * resolves {@link #createdBy} / {@link #updatedBy} from the current authenticated principal
 * (falling back to {@code "SYSTEM"} for scheduled jobs and seed scripts). {@link #version}
 * backs optimistic locking so concurrent updates — e.g. two simultaneous stock decrements on
 * the same {@code Product} — fail fast with an {@code OptimisticLockException} instead of
 * silently overwriting one another.</p>
 */
@Getter
@Setter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @CreatedBy
    @Column(updatable = false, length = 100)
    private String createdBy;

    @LastModifiedBy
    @Column(length = 100)
    private String updatedBy;

    @Version
    private Long version;
}