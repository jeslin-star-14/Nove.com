package com.cadence.dto.request;

import com.cadence.entity.enums.BusinessType;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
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

/**
 * Seller onboarding application submitted to
 * {@code SellerRegistrationController#registerSeller}. Creates both a {@code User}
 * (role {@code SELLER}) and a {@code SellerProfile} in {@code SellerStatus.PENDING_APPROVAL}.
 *
 * <p>Also reused by {@code SellerProfileController#updateProfile} for editing an existing
 * seller's storefront details — {@link #password}/{@link #confirmPassword} are simply ignored
 * by {@code SellerServiceImpl} on that path since password changes go through the dedicated
 * {@code ChangePasswordRequest} flow instead.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"password", "confirmPassword"})
public class SellerRegisterRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[+]?[0-9]{10,15}$", message = "Phone number must be a valid 10-15 digit number")
    private String phone;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
    private String password;

    @NotBlank(message = "Please confirm your password")
    private String confirmPassword;

    @NotBlank(message = "Shop name is required")
    @Size(max = 150, message = "Shop name must not exceed 150 characters")
    private String shopName;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @NotNull(message = "Business type is required")
    private BusinessType businessType;

    @NotBlank(message = "Tax ID / GSTIN is required")
    @Size(max = 50, message = "Tax ID must not exceed 50 characters")
    private String taxId;

    @AssertTrue(message = "Password and confirmation password must match")
    private boolean isPasswordConfirmed() {
        return password == null || password.equals(confirmPassword);
    }
}