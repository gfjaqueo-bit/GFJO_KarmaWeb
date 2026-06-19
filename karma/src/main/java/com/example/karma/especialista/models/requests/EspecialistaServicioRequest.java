package com.example.karma.especialista.models.requests;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EspecialistaServicioRequest {

    @NotNull(message = "El ID del servicio es obligatorio")
    private Long servicioId;
}
