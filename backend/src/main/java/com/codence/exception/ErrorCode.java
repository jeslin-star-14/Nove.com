package com.cadence.exception;

import org.springframework.http.HttpStatus;

/**
 * Stable, machine-readable error codes returned in every {@link ErrorResponse}, alongside the
 * human-readable message. Frontend code should branch on {@link #name()} rather than parsing
 * the message string, since messages may be reworded without notice while codes are a contract.
 */
public enum ErrorCode {

    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND),
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST),
    BUSINESS_RULE_VIOLATION(HttpStatus.UNPROCESSABLE_ENTITY),
    DUPLICATE_RESOURCE(HttpStatus.CONFLICT),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED),
    ACCESS_DENIED(HttpStatus.FORBIDDEN),
    AUTHENTICATION_FAILED(HttpStatus.UNAUTHORIZED),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED),
    SUBSCRIPTION_EXPIRED(HttpStatus.PAYMENT_REQUIRED),
    FILE_UPLOAD_FAILED(HttpStatus.BAD_REQUEST),
    FILE_TOO_LARGE(HttpStatus.PAYLOAD_TOO_LARGE),
    PAYMENT_FAILED(HttpStatus.PAYMENT_REQUIRED),
    RATE_LIMIT_EXCEEDED(HttpStatus.TOO_MANY_REQUESTS),
    MAINTENANCE_MODE(HttpStatus.SERVICE_UNAVAILABLE),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR);

    private final HttpStatus httpStatus;

    ErrorCode(HttpStatus httpStatus) {
        this.httpStatus = httpStatus;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}