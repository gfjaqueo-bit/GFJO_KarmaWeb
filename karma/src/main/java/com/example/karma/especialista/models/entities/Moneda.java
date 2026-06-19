package com.example.karma.especialista.models.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "monedas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Moneda {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String codigo; // CLP, USD, EUR

    @Column(nullable = false)
    private String nombre; // Peso Chileno, Dólar, Euro

    @Column(length = 5)
    private String simbolo; // $, US$, €
}
