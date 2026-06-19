package com.example.karma.agenda.models.entities;

import com.example.karma.especialista.models.entities.Especialista;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "bloques_horarios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BloqueHorario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(nullable = false)
    private LocalTime horaInicio;

    @Column(nullable = false)
    private LocalTime horaFin;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoBloque estado = EstadoBloque.LIBRE;

    @Column(length = 20)
    private String modalidad;

    @Column(length = 20)
    private String tipoAtencion;

    @Builder.Default
    @Column(nullable = false)
    private Boolean aceptaFonasa = false;

    @Column
    private Integer precioFonasa;

    @Builder.Default
    @Column(nullable = false)
    private Boolean aceptaIsapre = false;

    @Column
    private Integer precioIsapre;

    @Builder.Default
    @Column(nullable = false)
    private Boolean aceptaParticular = false;

    @Column
    private Integer precioParticular;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "especialista_id", nullable = false)
    private Especialista especialista;
}
