package com.example.karma.patologia.models.entities;

import com.example.karma.usuario.models.entities.Usuario;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "paciente_patologias")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PacientePatologia {

    @EmbeddedId
    private PacientePatologiaId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("rutPaciente")
    @JoinColumn(name = "rut_paciente")
    private Usuario paciente;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("idPatologia")
    @JoinColumn(name = "id_patologia")
    private Patologia patologia;

    @Column(name = "fecha_diagnostico")
    private LocalDate fechaDiagnostico;

    @Column(name = "observaciones", columnDefinition = "TEXT")
    private String observaciones;
}
