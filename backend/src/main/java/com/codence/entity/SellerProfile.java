package com.cadence.entity;

import com.cadence.entity.enums.BusinessType;
import com.cadence.entity.enums.SellerStatus;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Business/storefront profile for a {@code User} with {@code role = SELLER}. Created in
 * {@code SellerStatus.PENDING_APPROVAL} by {@code SellerRegistrationController#registerSeller};
 * only visible on the public storefront ({@code ShopController}) once an administrator
 * transitions it to {@code ACTIVE} via {@code AdminSellerController#approveSeller}.
 *
 * <p>Bank details are intentionally plain columns rather than a separate encrypted-at-rest
 * table in this scaffold — in a real production deployment these should go through column-level
 * encryption or a dedicated payout-provider tokenization step rather than being stored as-is.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"bankAccountNumber"})
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "seller_profiles", indexes = {
        @Index(name = "idx_seller_profiles_shop_slug", columnList = "shop_slug", unique = true),
        @Index(name = "idx_seller_profiles_status", columnList = "status")
})
public class SellerProfile extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "shop_name", nullable = false, length = 150)
    private String shopName;

    @Column(name = "shop_slug", nullable = false, unique = true, length = 170)
    private String shopSlug;

    @Column(length = 1000)
    private String description;

    @Column(name = "logo_url")
    private String logoUrl;

    @Column(name = "banner_url")
    private String bannerUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "business_type", nullable = false, length = 40)
    private BusinessType businessType;

    @Column(name = "tax_id", length = 50)
    private String taxId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private SellerStatus status = SellerStatus.PENDING_APPROVAL;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @ElementCollection
    @Builder.Default
    private List<String> documentUrls = new ArrayList<>();

    // ---- Payout bank details ----
    @Column(name = "bank_account_holder_name", length = 150)
    private String bankAccountHolderName;

    @Column(name = "bank_account_number", length = 50)
    private String bankAccountNumber;

    @Column(name = "bank_ifsc_code", length = 20)
    private String bankIfscCode;

    @Column(name = "bank_name", length = 150)
    private String bankName;

    // ---- Denormalized, recomputed periodically for cheap storefront reads ----
    @Column(name = "average_rating", precision = 3, scale = 2)
    @Builder.Default
    private BigDecimal averageRating = BigDecimal.ZERO;

    @Column(name = "total_reviews")
    @Builder.Default
    private Integer totalReviews = 0;

    @Column(name = "total_products_sold")
    @Builder.Default
    private Integer totalProductsSold = 0;

    @OneToOne(mappedBy = "sellerProfile", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private SellerSubscription currentSubscription;
}