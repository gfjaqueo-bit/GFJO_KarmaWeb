package com.example.karma.patologia.models.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "patologias")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Patologia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_patologia")
    private Long idPatologia;

    @Column(name = "nombre_patologia", nullable = false)
    private String nombrePatologia;

    @Column(name = "descripcion", columnDefinition = "TEXT")
    private String descripcion;

    @Builder.Default
    @Column(name = "activo", nullable = false)
    private Boolean activo = true;
}
