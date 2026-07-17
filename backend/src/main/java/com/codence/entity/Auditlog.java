package com.cadence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * An immutable record of a sensitive or administrative action, written by
 * {@code AuditLogServiceImpl} whenever an administrator approves/rejects a seller, overrides an
 * order status, updates {@link PlatformSettings}, or performs any other action worth being able
 * to trace after the fact. Intentionally append-only — nothing in the codebase should ever
 * update or delete a row here.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "audit_logs", indexes = {
        @Index(name = "idx_audit_logs_entity", columnList = "entity_name, entity_id"),
        @Index(name = "idx_audit_logs_performed_by", columnList = "performed_by")
})
public class AuditLog extends BaseEntity {

    @Column(name = "entity_name", nullable = false, length = 100)
    private String entityName;

    @Column(name = "entity_id", nullable = false)
    private Long entityId;

    /** Short verb describing the action, e.g. {@code SELLER_APPROVED}, {@code ORDER_STATUS_OVERRIDDEN}. */
    @Column(nullable = false, length = 100)
    private String action;

    @Column(name = "performed_by", length = 100)
    private String performedBy;

    @Lob
    @Column(name = "old_value")
    private String oldValue;

    @Lob
    @Column(name = "new_value")
    private String newValue;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;
}