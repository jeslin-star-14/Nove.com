package com.cadence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * A subscription tier a seller can purchase (e.g. Free / Basic / Premium), managed exclusively
 * by administrators via {@code AdminSubscriptionController}. Defines the commercial terms —
 * price, billing period, product listing cap and platform commission rate — that a
 * {@link SellerSubscription} locks in for a seller at the time they subscribe.
 *
 * <p>Changing a plan's terms here does not retroactively affect sellers already subscribed to
 * it — {@code SubscriptionServiceImpl} is expected to apply changes only from each seller's
 * next renewal cycle.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "subscription_plans")
public class SubscriptionPlan extends BaseEntity {

    @Column(nullable = false, unique = true, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "billing_cycle_days", nullable = false)
    @Builder.Default
    private Integer billingCycleDays = 30;

    /** {@code null} or a negative value denotes unlimited listings. */
    @Column(name = "product_listing_limit")
    private Integer productListingLimit;

    @Column(name = "commission_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal commissionRate;

    @ElementCollection
    @Builder.Default
    private List<String> features = new ArrayList<>();

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "display_order")
    @Builder.Default
    private Integer displayOrder = 0;
}