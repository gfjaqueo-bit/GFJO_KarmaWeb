package com.example.karma.usuario.models.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "estados_civiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EstadoCivil {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String nombre; // SOLTERO_A, CASADO_A, DIVORCIADO_A, VIUDO_A, CONVIVIENTE, SEPARADO_A
}
