package com.example.karma.sesion.models.requests;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CambiarEspecialistaRequest {

    @NotNull(message = "El ID del especialista es obligatorio")
    private Long especialistaId;

    @NotNull(message = "El ID del bloque horario es obligatorio")
    private Long bloqueHorarioId;

    @NotNull(message = "El ID del servicio del especialista es obligatorio")
    private Long especialistaServicioId;
}
