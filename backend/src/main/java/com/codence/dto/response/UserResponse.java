package com.cadence.dto.response;

import com.cadence.entity.enums.Role;
import com.cadence.entity.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Public-safe view of a {@code User} — never includes the password hash — returned by
 * {@code CustomerProfileController}, {@code AdminCustomerController} and anywhere else a user's
 * profile needs to be shown.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private String avatarUrl;
    private Role role;
    private UserStatus status;
    private boolean emailVerified;
    private LocalDateTime lastLoginAt;
    private LocalDateTime createdAt;
}