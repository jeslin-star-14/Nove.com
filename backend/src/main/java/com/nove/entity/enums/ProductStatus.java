package com.cadence.entity.enums;

/**
 * Publication status of a {@code Product} listing, controlled by the seller via
 * {@code SellerProductController#updateProductStatus}. Only {@code ACTIVE} products belonging
 * to an {@code ACTIVE} seller are ever returned by the public {@code ProductController} /
 * {@code SearchController} — {@code ProductServiceImpl} must enforce that visibility rule on
 * every public-facing query.
 */
public enum ProductStatus {

    /** Being edited by the seller; saved but not yet submitted for public visibility. */
    DRAFT,

    /** Live and purchasable on the public storefront. */
    ACTIVE,

    /** Temporarily hidden from the storefront by the seller, without deleting the listing
     *  or its order history. */
    INACTIVE,

    /** All variants/stock are exhausted; still visible on product pages but not purchasable
     *  until restocked. */
    OUT_OF_STOCK,

    /** Removed by an administrator for a policy violation (counterfeit, prohibited item, etc.). */
    REMOVED
}