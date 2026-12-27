package com.vut.authentication.controller;

import com.vut.authentication.dto.*;
import com.vut.authentication.security.JwtTokenProvider;
import com.vut.authentication.service.Userservice;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Authentication and token management endpoints")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private Userservice userservice;

    @Value("${jwt.expiration}")
    private Long tokenExpirationTime;

    @PostMapping("/login")
    @Operation(
        summary = "Login",
        description = "Authenticate a use with username/password and returns access and refresh JWT tokens.",
        security = {}
    )
    public ResponseEntity<?> login (@RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    loginRequest.getUsername(),
                    loginRequest.getPassword()
                )
            );

            String accessToken = tokenProvider.generateToken(loginRequest.getUsername());
            String refreshToken = tokenProvider.generateRefeshToken(loginRequest.getUsername());

            LoginResponse response = new LoginResponse(
                accessToken,
                refreshToken,
                tokenExpirationTime,
                loginRequest.getUsername()
            );

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse(e.getMessage(), 401));
        }
    }

    @PostMapping("/signup")
    @Operation(
        summary = "Sign up",
        description = "Creates a new user account",
        security = {}
    )
    public ResponseEntity<?> signup(@RequestBody SignUpRequest signUpRequest) {
        try {
            UserDto userDto = userservice.registerUser(signUpRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(userDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse(e.getMessage(), 400));
        }
    }

    @PostMapping("/refresh")
    @Operation(
        summary = "Refresh token",
        description = "Generates a new access token and refresh token from a valid refresh token in the Authentication header."
    )
    public ResponseEntity<?> refreshToken(
        @Parameter(description = "Bearer refresh token. Format: Bearer <token>")
        @RequestHeader("Authentication") String bearerToken
    ) {
        try {
            String token = bearerToken.substring(7);
            if (tokenProvider.validateToken(token)) {
                String username = tokenProvider.getUsernameFromToken(token);
                String newAccessToken = tokenProvider.generateToken(username);
                String newRefreshToken = tokenProvider.generateRefeshToken(username);

                LoginResponse response = new LoginResponse(
                    newAccessToken,
                    newRefreshToken,
                    tokenExpirationTime,
                    username
                );
                return ResponseEntity.ok(response);
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Invalid token", 401));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Invalid token", 401));
        }
    }

    @GetMapping("/me")
    @Operation(
        summary = "Get current user",
        description = "Returns the profile of the currently authenticated user from the JWT token."
    )
    public ResponseEntity<?> getCurrentUser (
        @Parameter(description = "Bearer access token. Format: Bearer <token>")
        @RequestHeader("Authentication") String bearerToken
    ) {
        try {
            String token = bearerToken.substring(7);
            String username = tokenProvider.getUsernameFromToken(token);
            UserDto userDto = userservice.getUsersByUsername(username);
            return ResponseEntity.ok(userDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Unauthorized", 401));
        }
    }
}
