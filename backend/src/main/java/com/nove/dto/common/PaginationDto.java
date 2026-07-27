package com.cadence.dto.common;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/**
 * Common shape for the {@code page} / {@code size} / {@code sortBy} / {@code sortDirection}
 * query parameters repeated across nearly every list endpoint in the codebase. Controllers may
 * bind this directly instead of four separate {@code @RequestParam}s, then convert it to a
 * Spring Data {@link Pageable} in one call via {@link #toPageable()} or
 * {@link #toPageable(String)}.
 *
 * <p>Deliberately caps {@link #size} in {@link #toPageable()} to guard against a caller
 * requesting an unreasonably large page (e.g. {@code size=100000}) that would force the database
 * to materialize far more rows than any UI could display.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaginationDto {

    private static final int MAX_PAGE_SIZE = 100;

    @Builder.Default
    private int page = 0;

    @Builder.Default
    private int size = 20;

    private String sortBy;

    @Builder.Default
    private Sort.Direction sortDirection = Sort.Direction.DESC;

    /**
     * Builds a {@link Pageable} unsorted, for callers that apply their own sort logic
     * (e.g. a relevance-ranked search) downstream.
     */
    public Pageable toPageable() {
        return PageRequest.of(page, cappedSize());
    }

    /**
     * Builds a sorted {@link Pageable}, falling back to the given default sort field if
     * {@link #sortBy} was not supplied by the caller.
     */
    public Pageable toPageable(String defaultSortBy) {
        String field = (sortBy != null && !sortBy.isBlank()) ? sortBy : defaultSortBy;
        return PageRequest.of(page, cappedSize(), Sort.by(sortDirection, field));
    }

    private int cappedSize() {
        return Math.min(size, MAX_PAGE_SIZE);
    }
}