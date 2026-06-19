package com.example.karma.usuario.models.requests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class AdminUsuarioUpdateRequest {

    @NotBlank(message = "El primer nombre es obligatorio")
    private String priNombreUsuario;

    private String segNombreUsuario;

    @NotBlank(message = "El primer apellido es obligatorio")
    private String priApellidoUsuario;

    private String segApellidoUsuario;

    @Email(message = "El email debe ser válido")
    @NotBlank(message = "El email es obligatorio")
    private String email;

    private LocalDate fechaNacimiento;

    private String fotoUrl;

    @NotNull(message = "El ID de rol es obligatorio")
    private Long rolId;

    @NotNull(message = "El estado activo es obligatorio")
    private Boolean activo;

    private Long estadoCivilId;

    private Long sexoBiologicoId;

    private Long generoId;

    private String telefono;
}
