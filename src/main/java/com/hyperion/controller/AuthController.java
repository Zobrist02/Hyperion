package com.hyperion.controller;

import com.hyperion.dto.LoginRequestDto;
import com.hyperion.dto.LoginResponseDto;
import com.hyperion.dto.SignupRequestDto;
import com.hyperion.dto.SignupResponseDto;
import com.hyperion.security.AuthService;
import com.hyperion.security.AuthSession;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.time.Instant;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String REFRESH_COOKIE_NAME = "hyperion_refresh";

    private final AuthService authService;

    @Value("${jwt.refresh-cookie-secure}")
    private boolean refreshCookieSecure;

    @Value("${jwt.refresh-cookie-same-site}")
    private String refreshCookieSameSite;

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDto> login(@RequestBody LoginRequestDto loginRequestDto) {
        AuthSession session = authService.login(loginRequestDto);

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie(session).toString())
                .body(session.loginResponse());
    }

    @PostMapping("/refresh")
    public ResponseEntity<LoginResponseDto> refresh(
            @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken,
            HttpServletResponse response
    ) {
        try {
            AuthSession session = authService.refresh(refreshToken);

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, refreshCookie(session).toString())
                    .body(session.loginResponse());
        } catch (AuthenticationException exception) {
            response.addHeader(HttpHeaders.SET_COOKIE, expiredRefreshCookie().toString());
            throw exception;
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken
    ) {
        authService.logout(refreshToken);

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, expiredRefreshCookie().toString())
                .build();
    }

    @PostMapping("/signup")
    public ResponseEntity<SignupResponseDto> signup(@RequestBody SignupRequestDto signupRequestDto) {
        return ResponseEntity.ok(authService.signup(signupRequestDto));
    }

    private ResponseCookie refreshCookie(AuthSession session) {
        Duration remainingLifetime = Duration.between(Instant.now(), session.refreshExpiresAt());

        if (remainingLifetime.isNegative()) {
            remainingLifetime = Duration.ZERO;
        }

        return ResponseCookie.from(REFRESH_COOKIE_NAME, session.refreshToken())
                .httpOnly(true)
                .secure(refreshCookieSecure)
                .sameSite(refreshCookieSameSite)
                .path("/auth")
                .maxAge(remainingLifetime)
                .build();
    }

    private ResponseCookie expiredRefreshCookie() {
        return ResponseCookie.from(REFRESH_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(refreshCookieSecure)
                .sameSite(refreshCookieSameSite)
                .path("/auth")
                .maxAge(Duration.ZERO)
                .build();
    }
}