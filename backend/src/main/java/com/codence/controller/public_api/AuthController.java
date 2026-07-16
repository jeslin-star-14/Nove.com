package com.cadence.controller.public_api;

import com.cadence.dto.request.ForgotPasswordRequest;
import com.cadence.dto.request.LoginRequest;
import com.cadence.dto.request.PasswordResetRequest;
import com.cadence.dto.request.RefreshTokenRequest;
import com.cadence.dto.request.RegisterRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.AuthResponse;
import com.cadence.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Unauthenticated authentication endpoints: customer registration, login, token refresh,
 * logout, and the forgot-password / reset-password / email-verification flows.
 *
 * <p>All endpoints here are open in {@code SecurityConfig}'s {@code permitAll()} matcher list —
 * a caller cannot possibly hold a JWT yet when calling most of them. {@code refresh-token} and
 * {@code logout} are the exceptions in spirit (they require a valid refresh token in the request
 * body rather than an access token in the {@code Authorization} header), which is why they also
 * sit here rather than behind role-based auth.</p>
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
@Tag(name = "Auth", description = "Registration, login, token refresh and password recovery")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register a new customer account and send a verification email")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Registration successful — please verify your email", response));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate with email and password, returning an access + refresh token pair")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/refresh-token")
    @Operation(summary = "Exchange a valid refresh token for a new access/refresh token pair")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request) {

        AuthResponse response = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.success("Token refreshed successfully", response));
    }

    @PostMapping("/logout")
    @Operation(summary = "Invalidate a refresh token, logging out of that session/device")
    public ResponseEntity<ApiResponse<Void>> logout(@Valid @RequestBody RefreshTokenRequest request) {
        authService.logout(request);
        return ResponseEntity.ok(ApiResponse.success("Logged out successfully", null));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Send a password reset link to the given email if an account exists for it")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        authService.forgotPassword(request);
        // Always return a generic success message here — confirming or denying account
        // existence via response content is an account-enumeration vector.
        return ResponseEntity.ok(ApiResponse.success(
                "If an account exists for that email, a reset link has been sent", null));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset a password using a valid reset token from the forgot-password email")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody PasswordResetRequest request) {

        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.success("Password reset successfully", null));
    }

    @GetMapping("/verify-email")
    @Operation(summary = "Verify a newly registered account's email address using the emailed token")
    public ResponseEntity<ApiResponse<Void>> verifyEmail(@RequestParam String token) {
        authService.verifyEmail(token);
        return ResponseEntity.ok(ApiResponse.success("Email verified successfully", null));
    }

    @PostMapping("/resend-verification")
    @Operation(summary = "Resend the email verification link, e.g. if the original expired or was lost")
    public ResponseEntity<ApiResponse<Void>> resendVerification(@RequestParam String email) {
        authService.resendVerificationEmail(email);
        return ResponseEntity.ok(ApiResponse.success(
                "If an account exists for that email, a verification link has been sent", null));
    }
}