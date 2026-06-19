package com.example.karma.patologia.models.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class PacientePatologiaId implements Serializable {

    @Column(name = "rut_paciente", nullable = false, length = 12)
    private String rutPaciente;

    @Column(name = "id_patologia", nullable = false)
    private Long idPatologia;
}
