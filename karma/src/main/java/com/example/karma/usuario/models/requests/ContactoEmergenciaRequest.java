package com.example.karma.usuario.models.requests;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ContactoEmergenciaRequest {

    @NotBlank(message = "El nombre del contacto es obligatorio")
    private String nombre;

    @NotBlank(message = "El apellido del contacto es obligatorio")
    private String apellido;

    @NotBlank(message = "El teléfono del contacto es obligatorio")
    private String telefono;

    @NotBlank(message = "La relación con el contacto es obligatoria")
    private String relacion;

    private String email;
}
