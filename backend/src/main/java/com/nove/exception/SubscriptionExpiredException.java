package com.cadence.exception;

import lombok.Getter;

/**
 * Thrown when a seller attempts an action gated by an active subscription — creating a new
 * product listing beyond their plan's limit, or any listing at all once their
 * {@code SellerSubscription} has lapsed into {@code SubscriptionStatus.EXPIRED}. Raised from
 * {@code ProductServiceImpl#createProduct} and similar plan-gated service methods.
 *
 * <p>Mapped by {@link GlobalExceptionHandler} to HTTP 402 (Payment Required), which the
 * frontend can use as a distinct signal to redirect the seller to
 * {@code SellerSubscriptionController#getAvailablePlans} rather than showing a generic error.</p>
 */
@Getter
public class SubscriptionExpiredException extends RuntimeException {

    private final Long sellerId;

    public SubscriptionExpiredException(String message, Long sellerId) {
        super(message);
        this.sellerId = sellerId;
    }

    public SubscriptionExpiredException(String message) {
        super(message);
        this.sellerId = null;
    }
}