package com.example.karma.patologia.models.requests;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class AsignarPatologiaRequest {

    @NotNull(message = "El ID de la patología es obligatorio")
    private Long idPatologia;

    private LocalDate fechaDiagnostico;

    private String observaciones;
}
