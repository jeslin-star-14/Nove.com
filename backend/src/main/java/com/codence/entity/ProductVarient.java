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

import java.math.BigDecimal;

/**
 * A purchasable variation of a {@link Product} — typically a size/color combination in a
 * fashion marketplace — each with its own SKU, price adjustment and stock count.
 *
 * <p>When a product has one or more variants, {@code CartServiceImpl} and
 * {@code OrderServiceImpl} must resolve stock and pricing from the selected variant, not the
 * parent {@link Product#getStockQuantity()} / {@link Product#getPrice()}, which apply only to
 * variant-less products.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = "product")
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "product_variants", indexes = {
        @Index(name = "idx_product_variants_product", columnList = "product_id"),
        @Index(name = "idx_product_variants_sku", columnList = "sku", unique = true)
})
public class ProductVariant extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false, unique = true, length = 80)
    private String sku;

    @Column(length = 30)
    private String size;

    @Column(length = 30)
    private String color;

    /** Added to (or subtracted from, if negative) the parent product's base price for this variant. */
    @Column(name = "additional_price", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal additionalPrice = BigDecimal.ZERO;

    @Column(name = "stock_quantity", nullable = false)
    @Builder.Default
    private Integer stockQuantity = 0;
}