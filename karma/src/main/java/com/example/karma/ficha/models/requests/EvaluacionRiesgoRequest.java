package com.example.karma.ficha.models.requests;

import lombok.Data;

import java.time.LocalDate;

@Data
public class EvaluacionRiesgoRequest {

    private LocalDate fechaObservacion;

    private String riesgoSuicida;

    private String riesgoAutoHeteroagresion;

    private String temasTratados;

    private String acuerdosCompromisos;
}
