package com.example.karma.usuario.models.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "usuario_telefonos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsuarioTelefono {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rut_usuario", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private String numero;

    @Column(nullable = false, length = 20)
    private String tipo; // PRINCIPAL, SECUNDARIO, TRABAJO

    @Builder.Default
    @Column(nullable = false)
    private Boolean esPrincipal = false;
}
