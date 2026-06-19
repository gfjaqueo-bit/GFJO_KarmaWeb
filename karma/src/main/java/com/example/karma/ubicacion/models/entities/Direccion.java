package com.example.karma.ubicacion.models.entities;

import com.example.karma.usuario.models.entities.Usuario;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "direcciones")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Direccion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_direccion")
    private Long idDireccion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rut_usuario", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private String calle;

    private String numero;

    private String depto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_comuna", nullable = false)
    private Comuna comuna;

    @Builder.Default
    @Column(nullable = false)
    private Boolean esPrincipal = false;
}
