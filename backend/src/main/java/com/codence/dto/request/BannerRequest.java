package com.cadence.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDate;

/**
 * Metadata payload for {@code AdminBannerController}'s create/update endpoints, submitted
 * alongside the banner image as a separate {@code multipart/form-data} part — see
 * {@code AdminBannerController#createBanner}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class BannerRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 150, message = "Title must not exceed 150 characters")
    private String title;

    private String linkUrl;

    @Min(value = 0, message = "Display order cannot be negative")
    @Builder.Default
    private Integer displayOrder = 0;

    @Builder.Default
    private boolean active = true;

    private LocalDate startDate;

    private LocalDate endDate;

    @AssertTrue(message = "End date must be on or after the start date")
    private boolean isDateRangeValid() {
        return startDate == null || endDate == null || !endDate.isBefore(startDate);
    }
}