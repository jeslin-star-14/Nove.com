package com.nove.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RejectSellerRequest {
    @NotBlank(message = "Rejection reason is required")
    private String reason;
}
