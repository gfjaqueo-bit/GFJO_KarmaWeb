package com.example.karma.auth.models.requests;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class RegisterRequest {

    @NotBlank(message = "El RUT es obligatorio")
    private String rut;

    @NotBlank(message = "El primer nombre es obligatorio")
    private String priNombreUsuario;

    private String segNombreUsuario;

    @NotBlank(message = "El primer apellido es obligatorio")
    private String priApellidoUsuario;

    private String segApellidoUsuario;

    @Email(message = "El email debe ser válido")
    @NotBlank(message = "El email es obligatorio")
    private String email;

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
    private String password;

    private LocalDate fechaNacimiento;

    private Long estadoCivilId;

    private Long sexoBiologicoId;

    private Long generoId;

    private String telefono;
}
