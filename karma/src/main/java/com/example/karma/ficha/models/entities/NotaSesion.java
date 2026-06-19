package com.example.karma.ficha.models.entities;

import com.example.karma.sesion.models.entities.Sesion;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "notas_sesion")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotaSesion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_nota")
    private Long idNota;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_ficha", nullable = false)
    private FichaClinica fichaClinica;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_sesion")
    private Sesion sesion;

    @Column(name = "fecha_nota", nullable = false)
    private LocalDate fechaNota;

    // Formato SOAP
    @Column(name = "subjetivo", columnDefinition = "TEXT")
    private String subjetivo;

    @Column(name = "objetivo", columnDefinition = "TEXT")
    private String objetivo;

    @Column(name = "analisis", columnDefinition = "TEXT")
    private String analisis;

    @Column(name = "plan", columnDefinition = "TEXT")
    private String plan;
}
