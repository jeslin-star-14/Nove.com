package com.cadence.entity.enums;

/**
 * The three account types in Cadence's role-based access model. Mirrors the URL-level
 * authorization groups enforced in {@code SecurityConfig} ({@code /api/admin/**},
 * {@code /api/seller/**}, {@code /api/customer/**}) and drives which {@code GrantedAuthority}
 * (e.g. {@code ROLE_ADMIN}) is attached to a {@code User}'s JWT claims by
 * {@code CustomUserDetailsService}.
 *
 * <p>A {@code User} has exactly one {@code Role} for its lifetime — a seller who also wants to
 * shop is expected to register a separate customer account, not have this enum switched on an
 * existing one.</p>
 */
public enum Role {

    /** Full platform administrator — manages sellers, customers, catalog taxonomy, and settings. */
    ADMIN,

    /** A merchant who lists and sells products through their own storefront. */
    SELLER,

    /** An end-shopper who browses, purchases, and reviews products. */
    CUSTOMER
}