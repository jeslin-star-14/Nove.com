package com.cadence.entity.enums;

/**
 * Billing lifecycle of a {@code SellerSubscription} against a {@code SubscriptionPlan}. Driven
 * by {@code SellerSubscriptionController} (subscribe/cancel) and the {@code SubscriptionScheduler}
 * background job, which sweeps for subscriptions crossing into {@code EXPIRED} once their
 * billing period lapses without renewal.
 */
public enum SubscriptionStatus {

    /** Subscription created; awaiting payment confirmation for the plan fee. */
    PENDING_PAYMENT,

    /** Paid and currently in force — the seller has access to the plan's listing limits and features. */
    ACTIVE,

    /** Cancelled by the seller or an administrator, but usable until the current paid period ends. */
    CANCELLED,

    /** Billing period lapsed without renewal or payment; plan benefits are no longer in effect. */
    EXPIRED,

    /** Payment for a renewal attempt failed; typically enters a short grace period
     *  (see {@code app.subscription.grace-period-days}) before falling through to {@code EXPIRED}. */
    PAYMENT_FAILED
}