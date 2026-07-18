package com.cadence.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Create/update payload for {@code AdminSubscriptionController}'s plan-catalog endpoints.
 * Changes to an existing plan take effect only from each subscriber's next billing cycle — see
 * {@code SubscriptionPlan}'s class-level note — never retroactively.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class SubscriptionPlanRequest {

    @NotBlank(message = "Plan name is required")
    @Size(max = 100, message = "Plan name must not exceed 100 characters")
    private String name;

    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", message = "Price cannot be negative")
    private BigDecimal price;

    @Min(value = 1, message = "Billing cycle must be at least 1 day")
    @Builder.Default
    private Integer billingCycleDays = 30;

    /** {@code null} or negative denotes unlimited listings. */
    private Integer productListingLimit;

    @NotNull(message = "Commission rate is required")
    @DecimalMin(value = "0.0", message = "Commission rate cannot be negative")
    private BigDecimal commissionRate;

    @Builder.Default
    private List<String> features = new ArrayList<>();

    @Builder.Default
    private boolean active = true;

    @Min(value = 0, message = "Display order cannot be negative")
    @Builder.Default
    private Integer displayOrder = 0;
}