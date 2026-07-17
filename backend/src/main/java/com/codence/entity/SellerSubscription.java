package com.cadence.entity;

import com.cadence.entity.enums.SubscriptionStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDate;

/**
 * A single billing period of a seller's subscription to a {@link SubscriptionPlan}. A new row
 * is created on every subscribe/renew/upgrade via {@code SellerSubscriptionController}; history
 * is preserved (rather than mutating one row in place) so
 * {@code SellerSubscriptionController#getBillingHistory} has a real audit trail to show.
 *
 * <p>{@link #status} transitions are swept by {@code SubscriptionScheduler}: an
 * {@code ACTIVE} subscription whose {@link #endDate} has passed without renewal flips to
 * {@code EXPIRED}, which in turn should cause {@code ProductServiceImpl} to stop accepting new
 * listings beyond the seller's now-inactive plan limits.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "seller_subscriptions", indexes = {
        @Index(name = "idx_seller_subscriptions_seller_status", columnList = "seller_profile_id, status")
})
public class SellerSubscription extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seller_profile_id", nullable = false)
    private SellerProfile sellerProfile;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "plan_id", nullable = false)
    private SubscriptionPlan plan;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private SubscriptionStatus status = SubscriptionStatus.PENDING_PAYMENT;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "auto_renew", nullable = false)
    @Builder.Default
    private boolean autoRenew = true;

    @Column(name = "amount_paid", precision = 10, scale = 2)
    private java.math.BigDecimal amountPaid;

    @Column(name = "razorpay_payment_id")
    private String razorpayPaymentId;

    @Column(name = "cancellation_reason", length = 500)
    private String cancellationReason;
}