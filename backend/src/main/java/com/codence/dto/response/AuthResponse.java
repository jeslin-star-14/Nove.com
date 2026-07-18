package com.cadence.dto.response;

import com.cadence.entity.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Token pair and minimal identity info returned by {@code AuthController#register},
 * {@code #login} and {@code #refreshToken}. Kept deliberately thin — the frontend fetches the
 * full profile separately via {@code CustomerProfileController} / {@code SellerProfileController}
 * once authenticated, rather than this response trying to double as a full user DTO.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private Role role;
    private String accessToken;
    private String refreshToken;
    private long expiresIn;

    @Builder.Default
    private String tokenType = "Bearer";
}