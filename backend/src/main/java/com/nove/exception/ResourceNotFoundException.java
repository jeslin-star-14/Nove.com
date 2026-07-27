package com.cadence.exception;

import lombok.Getter;

/**
 * Thrown whenever a lookup by id (or another unique key) finds nothing — a product, order,
 * seller, category, coupon, etc. that doesn't exist or, just as often, doesn't belong to the
 * caller. Deliberately used for both "doesn't exist" and "isn't yours" cases (e.g. a customer
 * requesting another customer's order) rather than a separate exception for the latter, so a
 * caller probing for other users' resource ids can't distinguish "not found" from
 * "not yours" through the error response.
 *
 * <p>Mapped by {@link GlobalExceptionHandler} to HTTP 404.</p>
 */
@Getter
public class ResourceNotFoundException extends RuntimeException {

    private final String resourceName;
    private final String fieldName;
    private final Object fieldValue;

    public ResourceNotFoundException(String resourceName, String fieldName, Object fieldValue) {
        super(String.format("%s not found with %s: '%s'", resourceName, fieldName, fieldValue));
        this.resourceName = resourceName;
        this.fieldName = fieldName;
        this.fieldValue = fieldValue;
    }

    public ResourceNotFoundException(String message) {
        super(message);
        this.resourceName = null;
        this.fieldName = null;
        this.fieldValue = null;
    }
}