package com.example.karma.auth.models.responses;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String userRut;
    private String nombre;
    private String email;
    private String rol;
    private Long especialistaId;
}
