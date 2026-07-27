package com.cadence.entity;

import com.cadence.entity.enums.OrderStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
 * A single product line within an {@link Order}, scoped to one {@link SellerProfile} — the
 * unit {@code SellerOrderController} reads and updates. Product name/image/price are snapshotted
 * at order time (not read live from {@link Product}) so a later price change, rename, or
 * deletion never alters historical order records.
 *
 * <p>{@link #itemStatus} allows each seller's portion of a multi-vendor order to progress
 * through fulfillment independently — one seller can mark their items {@code SHIPPED} while
 * another seller's items in the same order are still {@code PROCESSING}.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"order", "product", "sellerProfile"})
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "order_items", indexes = {
        @Index(name = "idx_order_items_order", columnList = "order_id"),
        @Index(name = "idx_order_items_seller", columnList = "seller_profile_id")
})
public class OrderItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "variant_id")
    private ProductVariant variant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seller_profile_id", nullable = false)
    private SellerProfile sellerProfile;

    // ---- Snapshot fields, frozen at order placement ----
    @Column(name = "product_name", nullable = false, length = 200)
    private String productName;

    @Column(name = "product_image_url")
    private String productImageUrl;

    @Column(name = "variant_description", length = 100)
    private String variantDescription;

    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_status", nullable = false, length = 20)
    @Builder.Default
    private OrderStatus itemStatus = OrderStatus.CONFIRMED;

    @Column(name = "shipping_carrier", length = 100)
    private String shippingCarrier;

    @Column(name = "tracking_number", length = 100)
    private String trackingNumber;
}