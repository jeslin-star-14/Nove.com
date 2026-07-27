package com.cadence.repository;

import com.cadence.entity.PlatformSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Data access for the singleton {@link PlatformSettings} row. Backs
 * {@code AdminSettingsController}; {@code AdminServiceImpl} is responsible for fetch-or-seed
 * semantics on first access — see the entity's class-level note — since a repository interface
 * has no natural way to enforce "exactly one row" on its own.
 */
@Repository
public interface PlatformSettingsRepository extends JpaRepository<PlatformSettings, Long> {
}