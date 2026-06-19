package com.example.karma.especialista.foto;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "especialista_fotos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EspecialistaFoto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "especialista_id", unique = true, nullable = false)
    private Long especialistaId;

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
