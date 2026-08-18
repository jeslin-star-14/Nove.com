package com.nove.service;

import com.nove.dto.request.*;
import com.nove.dto.response.AuthResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserService userService;

    public AuthResponse register(RegisterRequest request) {
        return userService.register(request);
    }

    public AuthResponse login(LoginRequest request) {
        return userService.login(request);
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        // TODO: Implement forgot password logic
        throw new RuntimeException("Forgot password not yet implemented");
    }

    public void resetPassword(PasswordResetRequest request) {
        // TODO: Implement password reset logic
        throw new RuntimeException("Password reset not yet implemented");
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        // TODO: Implement refresh token logic
        throw new RuntimeException("Refresh token not yet implemented");
    }

    public void logout(RefreshTokenRequest request) {
        // TODO: Implement logout logic
    }

    public void verifyEmail(String token) {
        // TODO: Implement email verification
    }

    public void resendVerificationEmail(String email) {
        // TODO: Implement resend verification
    }
}
