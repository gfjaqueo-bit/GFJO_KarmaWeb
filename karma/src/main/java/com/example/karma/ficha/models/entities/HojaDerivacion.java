package com.example.karma.ficha.models.entities;

import com.example.karma.ficha.models.enums.TipoDerivacion;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "hojas_derivacion")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HojaDerivacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_derivacion")
    private Long idDerivacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_ficha", nullable = false)
    private FichaClinica fichaClinica;

    @Column(name = "fecha_derivacion", nullable = false)
    private LocalDate fechaDerivacion;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_derivacion", nullable = false)
    private TipoDerivacion tipoDerivacion; // ENTRADA o SALIDA

    @Column(name = "profesional_derivante")
    private String profesionalDerivante;

    @Column(name = "institucion_derivante")
    private String institucionDerivante;

    @Column(name = "motivo_derivacion", columnDefinition = "TEXT")
    private String motivoDerivacion;

    @Column(name = "diagnostico_previo", columnDefinition = "TEXT")
    private String diagnosticoPrevio;

    @Column(name = "url_documento")
    private String urlDocumento;
}
