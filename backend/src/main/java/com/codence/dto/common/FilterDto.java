package com.cadence.dto.common;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Common search/filter criteria bag passed down to repository-level specifications, used by
 * every "list with optional filters" endpoint — {@code AdminSellerController#getSellers},
 * {@code AdminCustomerController#getCustomers}, {@code AdminOrderController#getOrders},
 * {@code ProductController#getProducts}, {@code SearchController#searchProducts}.
 *
 * <p>Every field is optional and {@code null} by default; a {@code null} field means
 * "don't filter on this criterion" rather than "match nothing." The service layer typically
 * translates a populated {@code FilterDto} into a JPA {@code Specification<T>} that composes
 * only the predicates for the fields actually set.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FilterDto {

    /** Free-text search — matched against name/email/shop-name/order-number depending on the entity being filtered. */
    private String search;

    /** Enum name as a string (e.g. {@code SellerStatus.ACTIVE.name()}) — kept generic so one DTO serves every status enum. */
    private String status;

    private Long categoryId;
    private Long subCategoryId;
    private Long sellerId;

    private BigDecimal minPrice;
    private BigDecimal maxPrice;

    private LocalDate dateFrom;
    private LocalDate dateTo;

    /**
     * @return {@code true} if none of the optional criteria are set, meaning the caller wants
     *         an unfiltered listing.
     */
    public boolean isEmpty() {
        return search == null && status == null && categoryId == null && subCategoryId == null
                && sellerId == null && minPrice == null && maxPrice == null
                && dateFrom == null && dateTo == null;
    }
}