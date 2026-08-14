package com.nove.service;

import com.nove.dto.request.ReviewRequest;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.ReviewResponse;
import com.nove.entity.Review;
import com.nove.exception.BusinessException;
import com.nove.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;

    public List<ReviewResponse> getProductReviews(Long productId) {
        return reviewRepository.findByProductId(productId).stream()
                .map(this::convertToResponse)
                .toList();
    }

    public PagedResponse<ReviewResponse> getReviewsByProductId(Long productId, Pageable pageable) {
        Page<Review> reviewPage = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId, pageable);
        
        List<ReviewResponse> content = reviewPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();

        return new PagedResponse<>(
                content,
                reviewPage.getNumber(),
                reviewPage.getSize(),
                reviewPage.getTotalElements(),
                reviewPage.getTotalPages(),
                reviewPage.isLast()
        );
    }

    public ReviewResponse createReview(ReviewRequest request) {
        throw new BusinessException("Review creation not yet implemented");
    }

    public ReviewResponse updateReview(Long reviewId, ReviewRequest request) {
        throw new BusinessException("Review update not yet implemented");
    }

    public void deleteReview(Long reviewId) {
        reviewRepository.deleteById(reviewId);
    }

    private ReviewResponse convertToResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
