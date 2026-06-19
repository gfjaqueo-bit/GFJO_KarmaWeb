package com.example.karma.usuario.models.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "sexo_biologico")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SexoBiologico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String nombre;
}
