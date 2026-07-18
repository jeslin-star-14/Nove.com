package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * The customer's current cart, re-validated against live product price and stock on every
 * read — see {@code CartServiceImpl}'s class-level contract. {@link #hasUnavailableItems}
 * lets the frontend surface a warning banner without the client having to inspect every item.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartResponse {

    @Builder.Default
    private List<CartItemDto> items = new ArrayList<>();

    private int totalItemCount;
    private BigDecimal subtotal;
    private boolean hasUnavailableItems;

    /** A single cart line, annotated with live availability so the frontend can flag it inline. */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CartItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String productImageUrl;
        private String productSlug;

        private Long variantId;
        private String variantDescription;

        private BigDecimal unitPrice;
        private Integer quantity;
        private BigDecimal lineTotal;

        private Long sellerId;
        private String sellerShopName;

        /** {@code false} if the product/variant was deactivated or its stock fell below the requested quantity since being added. */
        private boolean available;
        private Integer availableStock;
    }
}