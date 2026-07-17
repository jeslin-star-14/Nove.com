package com.cadence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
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

import java.util.ArrayList;
import java.util.List;

/**
 * A customer's rating and written feedback on a {@link Product}, managed through
 * {@code CustomerReviewController} and read publicly via {@code ProductController#getProductReviews}.
 *
 * <p>{@link #order} anchors the review to the specific completed order it was purchased in,
 * making this a verified-purchase review by construction — {@code ReviewServiceImpl} should
 * reject creating a review for a product/order pair that isn't {@code DELIVERED}, and enforce
 * at most one review per customer per product.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"product", "customer", "order"})
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "reviews", indexes = {
        @Index(name = "idx_reviews_product", columnList = "product_id"),
        @Index(name = "idx_reviews_customer", columnList = "customer_id")
})
public class Review extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private User customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(nullable = false)
    private Integer rating;

    @Column(length = 2000)
    private String comment;

    @ElementCollection
    @Builder.Default
    private List<String> imageUrls = new ArrayList<>();

    @Column(name = "seller_reply", length = 1000)
    private String sellerReply;

    @Column(name = "seller_replied_at")
    private java.time.LocalDateTime sellerRepliedAt;
}