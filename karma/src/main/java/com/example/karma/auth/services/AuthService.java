package com.example.karma.auth.services;

import com.example.karma.auth.models.requests.LoginRequest;
import com.example.karma.auth.models.requests.RegisterEspecialistaRequest;
import com.example.karma.auth.models.requests.RegisterRequest;
import com.example.karma.auth.models.responses.AuthResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse registerEspecialista(RegisterEspecialistaRequest request);
}
