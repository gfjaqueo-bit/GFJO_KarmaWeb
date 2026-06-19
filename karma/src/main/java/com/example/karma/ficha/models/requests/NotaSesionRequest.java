package com.example.karma.ficha.models.requests;

import lombok.Data;

import java.time.LocalDate;

@Data
public class NotaSesionRequest {

    private Long idSesion;

    private LocalDate fechaNota;

    private String subjetivo;

    private String objetivo;

    private String analisis;

    private String plan;
}
