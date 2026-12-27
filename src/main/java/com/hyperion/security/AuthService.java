package com.hyperion.security;

import com.hyperion.dto.LoginRequestDto;
import com.hyperion.dto.LoginResponseDto;
import com.hyperion.dto.SignupRequestDto;
import com.hyperion.dto.SignupResponseDto;
import com.hyperion.entity.RefreshTokenSession;
import com.hyperion.entity.User;
import com.hyperion.repository.RefreshTokenSessionRepository;
import com.hyperion.repository.UserRepository;
import com.hyperion.enums.Roles;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final String INVALID_REFRESH_TOKEN = "Refresh session is invalid or expired";

    private final AuthenticationManager authenticationManager;
    private final AuthUtil authUtil;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenSessionRepository refreshTokenSessionRepository;

    @Value("${jwt.refresh-idle-timeout-ms}")
    private long refreshIdleTimeoutMillis;

    @Value("${jwt.refresh-max-lifetime-ms}")
    private long refreshMaxLifetimeMillis;

    @Transactional
    public AuthSession login(LoginRequestDto loginRequestDto) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequestDto.getUsername(),
                        loginRequestDto.getPassword()
                )
        );

        User user = (User) authentication.getPrincipal();
        Instant now = Instant.now();
        Instant expiresAt = now.plusMillis(refreshMaxLifetimeMillis);
        String refreshToken = newRefreshToken();

        RefreshTokenSession session = new RefreshTokenSession();
        session.setTokenHash(hashToken(refreshToken));
        session.setUser(user);
        session.setCreatedAt(now);
        session.setLastUsedAt(now);
        session.setExpiresAt(expiresAt);
        session.setRevoked(false);
        refreshTokenSessionRepository.save(session);

        return new AuthSession(createLoginResponse(user), refreshToken, expiresAt);
    }

    @Transactional(noRollbackFor = BadCredentialsException.class)
    public AuthSession refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BadCredentialsException(INVALID_REFRESH_TOKEN);
        }

        RefreshTokenSession session = refreshTokenSessionRepository
                .findByTokenHash(hashToken(rawRefreshToken))
                .orElseThrow(() -> new BadCredentialsException(INVALID_REFRESH_TOKEN));

        Instant now = Instant.now();
        boolean idleExpired = !session.getLastUsedAt()
                .plusMillis(refreshIdleTimeoutMillis)
                .isAfter(now);
        boolean absoluteExpired = !session.getExpiresAt().isAfter(now);

        if (session.isRevoked() || idleExpired || absoluteExpired) {
            session.setRevoked(true);
            throw new BadCredentialsException(INVALID_REFRESH_TOKEN);
        }

        String rotatedRefreshToken = newRefreshToken();
        session.setTokenHash(hashToken(rotatedRefreshToken));
        session.setLastUsedAt(now);
        refreshTokenSessionRepository.save(session);

        User user = session.getUser();
        return new AuthSession(
                createLoginResponse(user),
                rotatedRefreshToken,
                session.getExpiresAt()
        );
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }

        refreshTokenSessionRepository.findByTokenHash(hashToken(rawRefreshToken))
                .ifPresent(session -> session.setRevoked(true));
    }

    private LoginResponseDto createLoginResponse(User user) {
        return new LoginResponseDto(
                authUtil.generateAccessToken(user),
                user.getId(),
                user.getUsername(),
                user.getName(),
                user.getRole()
        );
    }

    private String newRefreshToken() {
        byte[] randomBytes = new byte[32];
        SECURE_RANDOM.nextBytes(randomBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }

    public SignupResponseDto signup(SignupRequestDto request) {
        String username = request.getUsername();
        String email = request.getEmail();
        String phone = request.getPhone();

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username is already taken");
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        if (userRepository.existsByPhone(phone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number is already registered");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setUsername(username);
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setCreatedAt(LocalDateTime.now());

        User savedUser = userRepository.save(user);
        return new SignupResponseDto(savedUser.getId(), savedUser.getUsername());
    }
}