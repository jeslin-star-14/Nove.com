package com.cadence.dto.response;

import com.cadence.entity.enums.BusinessType;
import com.cadence.entity.enums.SellerStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Seller business profile view, reused across three distinct audiences with different field
 * visibility expectations:
 * <ul>
 *   <li>{@code ShopController} (public storefront) — branding + ratings only</li>
 *   <li>{@code SellerProfileController} (the seller's own view) — everything, including
 *       bank details and document URLs</li>
 *   <li>{@code AdminSellerController} (admin review) — everything, for approval decisions</li>
 * </ul>
 * {@code SellerServiceImpl} is responsible for nulling out the private fields
 * ({@link #bankAccountNumber}, {@link #bankIfscCode}, {@link #documentUrls}, {@link #taxId})
 * when mapping for the public storefront path — this single DTO is not, by itself, safe to
 * return verbatim to an unauthenticated caller.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SellerProfileResponse {

    private Long id;
    private Long userId;
    private String shopName;
    private String shopSlug;
    private String description;
    private String logoUrl;
    private String bannerUrl;
    private String email;
    private String phone;
    private BusinessType businessType;
    private String taxId;
    private SellerStatus status;
    private String rejectionReason;
    private List<String> documentUrls;

    // Payout details — present only in the seller's own and the admin's view.
    private String bankAccountHolderName;
    private String bankAccountNumber;
    private String bankIfscCode;
    private String bankName;

    private BigDecimal averageRating;
    private Integer totalReviews;
    private Integer totalProductsSold;

    private LocalDateTime createdAt;
}