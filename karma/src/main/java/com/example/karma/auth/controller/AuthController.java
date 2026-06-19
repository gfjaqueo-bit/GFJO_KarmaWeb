package com.example.karma.auth.controller;

import com.example.karma.auth.models.requests.LoginRequest;
import com.example.karma.auth.models.requests.RegisterEspecialistaRequest;
import com.example.karma.auth.models.requests.RegisterRequest;
import com.example.karma.auth.models.responses.AuthResponse;
import com.example.karma.auth.services.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register/especialista")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AuthResponse> registerEspecialista(@Valid @RequestBody RegisterEspecialistaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerEspecialista(request));
    }
}
