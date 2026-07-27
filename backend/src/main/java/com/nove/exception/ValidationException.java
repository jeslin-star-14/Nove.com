package com.cadence.exception;

import lombok.Getter;

import java.util.Collections;
import java.util.Map;

/**
 * Thrown for validation failures that occur inside service-layer logic rather than at the
 * controller boundary — where Jakarta Bean Validation's {@code @Valid} annotations (handled via
 * {@code MethodArgumentNotValidException} in {@link GlobalExceptionHandler}) don't reach. Typical
 * examples: a cross-field rule that depends on database state (e.g. a coupon's minimum order
 * amount against the actual cart total), or a manual check inside a service method before a
 * multi-step operation begins.
 *
 * <p>Mapped by {@link GlobalExceptionHandler} to HTTP 400, using the same
 * {@code ErrorResponse.fieldErrors} shape as bean-validation failures so the frontend doesn't
 * need to handle two different error formats for "the input was invalid."</p>
 */
@Getter
public class ValidationException extends RuntimeException {

    /** Field name → validation message, mirrored into {@code ErrorResponse.fieldErrors} by the handler. */
    private final Map<String, String> fieldErrors;

    public ValidationException(String message) {
        super(message);
        this.fieldErrors = Collections.emptyMap();
    }

    public ValidationException(String message, Map<String, String> fieldErrors) {
        super(message);
        this.fieldErrors = fieldErrors;
    }
}