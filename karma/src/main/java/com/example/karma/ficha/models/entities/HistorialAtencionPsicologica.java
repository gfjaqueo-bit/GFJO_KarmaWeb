package com.example.karma.ficha.models.entities;

import com.example.karma.ficha.models.enums.ModalidadAtencion;
import com.example.karma.ficha.models.enums.ModalidadIngreso;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "historial_atenciones_psicologicas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HistorialAtencionPsicologica {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_historial")
    private Long idHistorial;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_ficha", nullable = false)
    private FichaClinica fichaClinica;

    @Column(name = "fecha_inicio")
    private LocalDate fechaInicio;

    @Column(name = "fecha_cierre")
    private LocalDate fechaCierre;

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidad")
    private ModalidadAtencion modalidad;

    @Column(name = "numero_sesiones")
    private Integer numeroSesiones;

    @Column(name = "tipo_alta")
    private String tipoAlta; // voluntaria, abandono, derivacion, alta_clinica

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidad_ingreso")
    private ModalidadIngreso modalidadIngreso;

    @Column(name = "nombre_profesional_previo")
    private String nombreProfesionalPrevio;

    @Column(name = "institucion")
    private String institucion;

    @Column(name = "observaciones", columnDefinition = "TEXT")
    private String observaciones;
}
