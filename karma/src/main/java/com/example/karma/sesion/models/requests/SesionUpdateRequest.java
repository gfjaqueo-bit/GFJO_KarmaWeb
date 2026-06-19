package com.example.karma.sesion.models.requests;

import com.example.karma.sesion.models.entities.EstadoSesion;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class SesionUpdateRequest {

    @NotNull(message = "El estado es obligatorio")
    private EstadoSesion estado;

    private String notas;

    private BigDecimal precioFinal;
}
