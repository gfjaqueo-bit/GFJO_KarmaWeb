package com.example.karma.ficha.models.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "evaluaciones_riesgo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvaluacionRiesgo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_evaluacion")
    private Long idEvaluacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_ficha", nullable = false)
    private FichaClinica fichaClinica;

    @Column(name = "fecha_observacion", nullable = false)
    private LocalDate fechaObservacion;

    @Column(name = "riesgo_suicida", columnDefinition = "TEXT")
    private String riesgoSuicida;

    @Column(name = "riesgo_auto_heteroagresion", columnDefinition = "TEXT")
    private String riesgoAutoHeteroagresion;

    @Column(name = "temas_tratados", columnDefinition = "TEXT")
    private String temasTratados;

    @Column(name = "acuerdos_compromisos", columnDefinition = "TEXT")
    private String acuerdosCompromisos;
}
