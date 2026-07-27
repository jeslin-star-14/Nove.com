package com.cadence.entity.enums;

/**
 * Legal structure of a seller's business, collected during onboarding via
 * {@code SellerRegistrationController#registerSeller} and surfaced as form options through
 * {@code SellerRegistrationController#getBusinessTypes}. Used for tax-id validation rules and
 * KYC document requirements in {@code SellerServiceImpl}, which typically differ per type
 * (e.g. a sole proprietorship needs less documentation than a private limited company).
 */
public enum BusinessType {

    INDIVIDUAL,
    SOLE_PROPRIETORSHIP,
    PARTNERSHIP,
    PRIVATE_LIMITED,
    LIMITED_LIABILITY_PARTNERSHIP,
    PUBLIC_LIMITED
}