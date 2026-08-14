package com.nove.repository;

import com.nove.entity.Banner;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * Data access for homepage/promotional {@link Banner}s, managed by
 * {@code AdminBannerController}. {@link #findActiveForDisplay} is the query the public
 * storefront's homepage would use — active flag plus the optional start/end display window
 * both satisfied for "today."
 */
@Repository
public interface BannerRepository extends JpaRepository<Banner, Long> {

    List<Banner> findAllByOrderByDisplayOrderAsc();

    List<Banner> findByActiveOrderByDisplayOrderAsc(boolean active);

    Page<Banner> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query("SELECT b FROM Banner b WHERE b.active = true " +
           "AND (b.startDate IS NULL OR b.startDate <= :today) " +
           "AND (b.endDate IS NULL OR b.endDate >= :today) " +
           "ORDER BY b.displayOrder ASC")
    List<Banner> findActiveForDisplay(@org.springframework.data.repository.query.Param("today") LocalDate today);
}