package com.cadence.exception;

/**
 * Thrown when an authenticated caller is not permitted to perform the requested action —
 * distinct from Spring Security's own {@code AccessDeniedException} (role-level, checked before
 * the controller method even runs) in that this fires from *inside* a service method after a
 * more granular, data-dependent check — e.g. a seller attempting to ship an order that contains
 * none of their own products.
 *
 * <p>Used sparingly by design: for ownership checks on a resource identified by id (a seller
 * reading another seller's product, a customer reading another customer's order),
 * {@link ResourceNotFoundException} is preferred instead so the response doesn't confirm the
 * resource exists. Reserve this exception for cases where confirming existence is already
 * unavoidable or intentional.</p>
 *
 * <p>Mapped by {@link GlobalExceptionHandler} to HTTP 403.</p>
 */
public class UnauthorizedException extends RuntimeException {

    public UnauthorizedException(String message) {
        super(message);
    }
}