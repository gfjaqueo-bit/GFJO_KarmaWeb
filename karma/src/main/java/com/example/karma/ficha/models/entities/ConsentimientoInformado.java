package com.example.karma.ficha.models.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "consentimientos_informados")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsentimientoInformado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_consentimiento")
    private Long idConsentimiento;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_ficha", nullable = false)
    private FichaClinica fichaClinica;

    @Column(name = "fecha_firma", nullable = false)
    private LocalDate fechaFirma;

    @Column(name = "tipo")
    private String tipo; // ingreso, actualizacion, tratamiento_especifico

    @Column(name = "contenido", columnDefinition = "TEXT")
    private String contenido;

    @Builder.Default
    @Column(name = "firmado_paciente", nullable = false)
    private Boolean firmadoPaciente = false;

    @Builder.Default
    @Column(name = "firmado_profesional", nullable = false)
    private Boolean firmadoProfesional = false;

    @Column(name = "url_documento")
    private String urlDocumento;
}
