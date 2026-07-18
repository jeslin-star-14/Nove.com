package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Generic pagination envelope for list endpoints. Built from a Spring Data {@link Page} via
 * {@link #of(Page)} so every service method returning a page can hand back a client-friendly
 * shape (content + page metadata) without leaking Spring Data's {@code Page} interface — and its
 * lazy, request-bound internals — past the service layer.
 *
 * @param <T> the type of each element in {@link #content}
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PagedResponse<T> {

    private List<T> content;
    private int pageNumber;
    private int pageSize;
    private long totalElements;
    private int totalPages;
    private boolean first;
    private boolean last;

    public static <T> PagedResponse<T> of(Page<T> page) {
        return new PagedResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isFirst(),
                page.isLast()
        );
    }

    /**
     * Use when the page's element type has already been mapped to a response DTO
     * (e.g. {@code Page<Product>} → {@code List<ProductResponse>}) and only the metadata,
     * not the content list, should be copied from the source page.
     */
    public static <T> PagedResponse<T> of(Page<?> sourcePage, List<T> mappedContent) {
        return new PagedResponse<>(
                mappedContent,
                sourcePage.getNumber(),
                sourcePage.getSize(),
                sourcePage.getTotalElements(),
                sourcePage.getTotalPages(),
                sourcePage.isFirst(),
                sourcePage.isLast()
        );
    }
}