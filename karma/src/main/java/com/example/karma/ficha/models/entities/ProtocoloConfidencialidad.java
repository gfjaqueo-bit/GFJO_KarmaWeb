package com.example.karma.ficha.models.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "protocolos_confidencialidad")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProtocoloConfidencialidad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_protocolo")
    private Long idProtocolo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_ficha", nullable = false)
    private FichaClinica fichaClinica;

    @Column(name = "fecha", nullable = false)
    private LocalDate fecha;

    @Column(name = "tipo_protocolo")
    private String tipoProtocolo; // secreto_profesional, deber_denunciar, riesgo_vital

    @Column(name = "descripcion", columnDefinition = "TEXT")
    private String descripcion;

    @Builder.Default
    @Column(name = "firmado_paciente", nullable = false)
    private Boolean firmadoPaciente = false;

    @Column(name = "url_documento")
    private String urlDocumento;
}
