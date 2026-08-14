package com.nove.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BlockCustomerRequest {
    @NotBlank(message = "Reason is required")
    private String reason;
}
