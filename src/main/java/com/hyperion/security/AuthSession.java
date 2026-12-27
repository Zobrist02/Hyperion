package com.hyperion.security;

import com.hyperion.dto.LoginResponseDto;

import java.time.Instant;

public record AuthSession(
        LoginResponseDto loginResponse,
        String refreshToken,
        Instant refreshExpiresAt
) {
}