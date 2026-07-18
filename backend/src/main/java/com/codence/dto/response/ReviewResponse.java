package com.cadence.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * A product review, returned publicly via {@code ProductController#getProductReviews} and to
 * the reviewing customer via {@code CustomerReviewController#getMyReviews}. Reviewer identity is
 * limited to a first-name-and-initial style display name — {@code ReviewServiceImpl} should
 * never leak the reviewer's email or full profile through this DTO.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewResponse {

    private Long id;
    private Long productId;
    private String productName;

    private String reviewerDisplayName;
    private String reviewerAvatarUrl;
    private boolean verifiedPurchase;

    private Integer rating;
    private String comment;

    @Builder.Default
    private List<String> imageUrls = new ArrayList<>();

    private String sellerReply;
    private LocalDateTime sellerRepliedAt;

    private LocalDateTime createdAt;
}