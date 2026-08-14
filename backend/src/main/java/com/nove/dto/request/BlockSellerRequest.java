package com.nove.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BlockSellerRequest {
    @NotBlank(message = "Reason is required")
    private String reason;
}
