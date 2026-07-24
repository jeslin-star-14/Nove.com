package com.cadence.repository;

import com.cadence.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Append-only data access for {@link AuditLog}. Per the entity's class-level contract, no
 * service in the codebase should ever call {@code save} to update an existing row here — only
 * inserts. Read access (e.g. an admin audit trail screen) is intentionally minimal until that
 * screen is actually built.
 */
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    Page<AuditLog> findByEntityNameAndEntityIdOrderByCreatedAtDesc(String entityName, Long entityId, Pageable pageable);

    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
}