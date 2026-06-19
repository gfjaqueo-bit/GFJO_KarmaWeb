package com.example.karma.especialista.models.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "plataformas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Plataforma {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String nombre; // LINKEDIN, INSTAGRAM, TWITTER, FACEBOOK, WEBSITE

    private String urlBase;

    private String icono;
}
