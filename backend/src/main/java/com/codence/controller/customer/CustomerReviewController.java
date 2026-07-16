package com.cadence.controller.customer;

import com.cadence.dto.request.ReviewRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ReviewResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Product review management for the authenticated customer.
 *
 * <p>{@link ReviewService} is expected to enforce that a review can only be created against a
 * product the customer has actually received in a completed order (a "verified purchase"
 * pattern), and that a customer may only edit or delete their own reviews.</p>
 */
@RestController
@RequestMapping("/api/customer/reviews")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer - Reviews", description = "Authenticated customer's own product reviews")
public class CustomerReviewController {

    private final ReviewService reviewService;

    @GetMapping
    @Operation(summary = "List all reviews written by the authenticated customer")
    public ResponseEntity<ApiResponse<PagedResponse<ReviewResponse>>> getMyReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Long customerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<ReviewResponse> reviews = reviewService.getReviewsByCustomerId(customerId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Reviews fetched successfully", reviews));
    }

    @PostMapping
    @Operation(summary = "Submit a new review for a product from a completed, verified order")
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(
            @Valid @RequestBody ReviewRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        ReviewResponse review = reviewService.createReview(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Review submitted successfully", review));
    }

    @PutMapping("/{reviewId}")
    @Operation(summary = "Update one of the authenticated customer's own reviews")
    public ResponseEntity<ApiResponse<ReviewResponse>> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        ReviewResponse review = reviewService.updateReview(customerId, reviewId, request);
        return ResponseEntity.ok(ApiResponse.success("Review updated successfully", review));
    }

    @DeleteMapping("/{reviewId}")
    @Operation(summary = "Delete one of the authenticated customer's own reviews")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable Long reviewId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        reviewService.deleteReview(customerId, reviewId);
        return ResponseEntity.ok(ApiResponse.success("Review deleted successfully", null));
    }
}