package com.cadence.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Create/update payload for a discount {@code Coupon}. Used both by an administrator creating a
 * platform-wide coupon and by a seller creating a coupon scoped to their own products — the
 * calling controller sets {@code Coupon#sellerProfile} accordingly; this DTO carries no seller
 * identifier itself since that must never be client-supplied.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class CouponRequest {

    @NotBlank(message = "Coupon code is required")
    @Pattern(regexp = "^[A-Z0-9_-]{3,50}$", message = "Coupon code must be 3-50 uppercase letters, digits, hyphens or underscores")
    private String code;

    @Size(max = 255, message = "Description must not exceed 255 characters")
    private String description;

    @NotBlank(message = "Discount type is required")
    @Pattern(regexp = "PERCENTAGE|FIXED_AMOUNT", message = "Discount type must be PERCENTAGE or FIXED_AMOUNT")
    private String discountType;

    @NotNull(message = "Discount value is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Discount value must be greater than zero")
    private BigDecimal discountValue;

    @DecimalMin(value = "0.0", message = "Minimum order amount cannot be negative")
    @Builder.Default
    private BigDecimal minOrderAmount = BigDecimal.ZERO;

    /** Applies only when {@link #discountType} is {@code PERCENTAGE}; ignored otherwise. */
    private BigDecimal maxDiscountAmount;

    @Min(value = 1, message = "Usage limit must be at least 1 if specified")
    private Integer usageLimit;

    @NotNull(message = "Valid-from date is required")
    private LocalDateTime validFrom;

    @NotNull(message = "Valid-to date is required")
    private LocalDateTime validTo;

    @Builder.Default
    private boolean active = true;

    @AssertTrue(message = "Valid-to date must be after the valid-from date")
    private boolean isDateRangeValid() {
        return validFrom == null || validTo == null || validTo.isAfter(validFrom);
    }
}