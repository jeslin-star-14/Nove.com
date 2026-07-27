package com.cadence.exception;

import lombok.Getter;

/**
 * Thrown when a request is well-formed and authorized, but violates a domain/business rule —
 * e.g. deleting a category that still has products assigned, cancelling an order past its
 * cancellation window, or a coupon that's expired or usage-exhausted. The general-purpose
 * exception for "this operation doesn't make sense right now," distinct from
 * {@link ValidationException} (malformed input) and {@link ResourceNotFoundException}
 * (the target doesn't exist at all).
 *
 * <p>Mapped by {@link GlobalExceptionHandler} to HTTP 422 by default, or to
 * {@link #errorCode}'s own status if a more specific {@link ErrorCode} is supplied.</p>
 */
@Getter
public class BusinessException extends RuntimeException {

    private final ErrorCode errorCode;

    public BusinessException(String message) {
        super(message);
        this.errorCode = ErrorCode.BUSINESS_RULE_VIOLATION;
    }

    public BusinessException(String message, ErrorCode errorCode) {
        super(message);
        this.errorCode = errorCode;
    }
}