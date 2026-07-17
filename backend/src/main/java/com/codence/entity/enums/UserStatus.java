package com.cadence.entity.enums;

/**
 * Account-level lifecycle status for a {@code User}, independent of their {@link Role}.
 * Checked by {@code CustomUserDetailsService} on every authentication attempt and by
 * {@code AdminCustomerController} for support/moderation actions.
 */
public enum UserStatus {

    /** Registered but has not yet verified their email address. Login is typically still allowed. */
    PENDING_VERIFICATION,

    /** Fully verified and in good standing — the normal operating state. */
    ACTIVE,

    /** Manually suspended by an administrator, e.g. for a policy violation or fraud investigation.
     *  Blocks login until reactivated. */
    SUSPENDED,

    /** The account holder closed their own account, or it was soft-deleted by an administrator. */
    DEACTIVATED
}