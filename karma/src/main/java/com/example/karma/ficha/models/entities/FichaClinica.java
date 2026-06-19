package com.example.karma.ficha.models.entities;

import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.ficha.models.enums.ModalidadAtencion;
import com.example.karma.ficha.models.enums.ModalidadIngreso;
import com.example.karma.usuario.models.entities.ContactoEmergencia;
import com.example.karma.usuario.models.entities.Usuario;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fichas_clinicas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FichaClinica {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_ficha")
    private Long idFicha;

    @Column(name = "numero_ficha", nullable = false, unique = true)
    private String numeroFicha; // Ej: FC-2024-0001

    @Builder.Default
    @Column(name = "fecha_creacion", nullable = false)
    private LocalDate fechaCreacion = LocalDate.now();

    // --- Identificación ---

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rut_paciente", nullable = false)
    private Usuario paciente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_contacto_emergencia")
    private ContactoEmergencia contactoEmergencia;

    @Column(name = "ocupacion_paciente")
    private String ocupacionPaciente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_especialista_tratante")
    private Especialista especialistaTratante;

    // --- Motivo de ingreso ---

    @Column(name = "motivo_consulta", columnDefinition = "TEXT")
    private String motivoConsulta;

    @Column(name = "expectativas_proceso", columnDefinition = "TEXT")
    private String expectativasProceso;

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidad_atencion")
    private ModalidadAtencion modalidadAtencion;

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidad_ingreso")
    private ModalidadIngreso modalidadIngreso;

    // --- Anamnesis ---

    @Column(name = "historial_familiar", columnDefinition = "TEXT")
    private String historialFamiliar;

    @Column(name = "historial_medico", columnDefinition = "TEXT")
    private String historialMedico;

    @Column(name = "historial_social", columnDefinition = "TEXT")
    private String historialSocial;

    @Column(name = "historial_escolar_laboral", columnDefinition = "TEXT")
    private String historialEscolarLaboral;

    @Column(name = "antecedentes_tratamientos_previos", columnDefinition = "TEXT")
    private String antecedentesTratamientosPrevios;

    // --- Examen mental ---

    @Column(name = "examen_apariencia", columnDefinition = "TEXT")
    private String examenApariencia;

    @Column(name = "examen_conciencia", columnDefinition = "TEXT")
    private String examenConciencia;

    @Column(name = "examen_animo", columnDefinition = "TEXT")
    private String examenAnimo;

    @Column(name = "examen_afecto", columnDefinition = "TEXT")
    private String examenAfecto;

    @Column(name = "examen_atencion", columnDefinition = "TEXT")
    private String examenAtencion;

    @Column(name = "examen_orientacion", columnDefinition = "TEXT")
    private String examenOrientacion;

    @Column(name = "examen_memoria", columnDefinition = "TEXT")
    private String examenMemoria;

    @Column(name = "examen_pensamiento", columnDefinition = "TEXT")
    private String examenPensamiento;

    // --- Tablas hijas ---

    @Builder.Default
    @OneToMany(mappedBy = "fichaClinica", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<HistorialAtencionPsicologica> historialAtenciones = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "fichaClinica", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<NotaSesion> notasSesion = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "fichaClinica", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<EvaluacionRiesgo> evaluacionesRiesgo = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "fichaClinica", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ConsentimientoInformado> consentimientos = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "fichaClinica", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<HojaDerivacion> hojasDerivacion = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "fichaClinica", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ProtocoloConfidencialidad> protocolos = new ArrayList<>();
}
