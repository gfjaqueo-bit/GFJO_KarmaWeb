package com.example.karma.servicio.models.requests;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ServicioRequest {

    @NotBlank(message = "El nombre del servicio es obligatorio")
    private String nombre;

    @NotBlank(message = "La descripción del servicio es obligatoria")
    private String descripcion;
}
