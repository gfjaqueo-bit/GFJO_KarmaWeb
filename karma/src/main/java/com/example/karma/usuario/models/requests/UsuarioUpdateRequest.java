package com.example.karma.usuario.models.requests;

import lombok.Data;

import java.time.LocalDate;

@Data
public class UsuarioUpdateRequest {

    private String priNombreUsuario;

    private String segNombreUsuario;

    private String priApellidoUsuario;

    private String segApellidoUsuario;

    private LocalDate fechaNacimiento;

    private String fotoUrl;

    private Long estadoCivilId;

    private Long sexoBiologicoId;

    private Long generoId;

    private String telefono;
}
