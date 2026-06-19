package com.example.karma.paciente.foto;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "paciente_fotos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PacienteFoto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_rut", unique = true, nullable = false, length = 12)
    private String usuarioRut;

    @Column(columnDefinition = "MEDIUMBLOB")
    private byte[] datos;

    @Column(length = 100)
    private String contentType;

    @Column(length = 255)
    private String descripcion;

    @Builder.Default
    @Column(nullable = false)
    private LocalDateTime fechaCarga = LocalDateTime.now();
}
