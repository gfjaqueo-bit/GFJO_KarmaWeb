package com.example.karma.sesion.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SesionRequest {

    @NotNull(message = "El ID del bloque horario es obligatorio")
    private Long bloqueHorarioId;

    @NotNull(message = "El ID del servicio del especialista es obligatorio")
    private Long especialistaServicioId;

    @NotBlank(message = "El tipo de sesión es obligatorio")
    private String tipoSesion;

    @NotBlank(message = "El tipo de cobertura es obligatorio")
    private String tipoCobertura;

    private String notas;
}
