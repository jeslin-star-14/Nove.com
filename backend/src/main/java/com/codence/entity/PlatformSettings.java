package com.cadence.entity;

import jakarta.persistence.Column;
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

/**
 * Singleton row holding global, platform-wide configuration — commission defaults, tax rate,
 * shipping thresholds and maintenance mode — managed by {@code AdminSettingsController}.
 *
 * <p>Being a true singleton (exactly one row, conventionally id = 1), {@code AdminServiceImpl}
 * should fetch-or-seed this row on first access rather than allowing multiple rows to exist;
 * the table has no natural business key precisely because there's only ever one instance.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
@EqualsAndHashCode(callSuper = false, of = "id")
@Entity
@Table(name = "platform_settings")
public class PlatformSettings extends BaseEntity {

    @Column(name = "default_commission_rate", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal defaultCommissionRate = new BigDecimal("10.00");

    @Column(name = "tax_rate", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal taxRate = new BigDecimal("18.00");

    @Column(name = "free_shipping_threshold", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal freeShippingThreshold = new BigDecimal("999.00");

    @Column(name = "default_shipping_fee", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal defaultShippingFee = new BigDecimal("49.00");

    @Column(name = "min_order_amount", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal minOrderAmount = BigDecimal.ZERO;

    @Column(name = "maintenance_mode", nullable = false)
    @Builder.Default
    private boolean maintenanceMode = false;

    @Column(name = "support_email", length = 150)
    private String supportEmail;

    @Column(name = "support_phone", length = 20)
    private String supportPhone;
}