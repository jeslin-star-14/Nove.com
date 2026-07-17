package com.cadence.entity.enums;

/**
 * Onboarding and standing status for a {@code SellerProfile}, distinct from the underlying
 * {@code User}'s {@link UserStatus}. Drives the seller approval workflow surfaced through
 * {@code AdminSellerController} and gates whether a seller's storefront/listings are visible
 * on the public site via {@code ShopController} / {@code ProductController}.
 */
public enum SellerStatus {

    /** Application submitted via {@code SellerRegistrationController}; awaiting admin review.
     *  No products can be listed and the storefront is not publicly visible. */
    PENDING_APPROVAL,

    /** Approved by an administrator — storefront is live and the seller can list products
     *  and receive orders. */
    ACTIVE,

    /** Application was reviewed and declined; a rejection reason is recorded on the profile. */
    REJECTED,

    /** Previously active seller temporarily taken offline by an administrator — storefront and
     *  all listings are hidden until reactivated. */
    SUSPENDED,

    /** The seller closed their own account, or it was permanently deactivated. */
    DEACTIVATED
}