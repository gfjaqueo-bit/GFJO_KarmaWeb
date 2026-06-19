package com.example.karma.especialista.models.entities;

import com.example.karma.usuario.models.entities.Usuario;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLRestriction;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "especialistas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Especialista {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titulo;

    @Column(length = 500)
    private String descripcionCorta;

    @Column(columnDefinition = "TEXT")
    private String descripcionLarga;

    private Integer aniosExperiencia;

    @Builder.Default
    private String fotoUrl = "/images/placeholder-profesional.jpg";

    @Builder.Default
    @Column(nullable = false)
    private Boolean activo = true;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rut_usuario", nullable = false, unique = true)
    private Usuario usuario;

    @Builder.Default
    @OneToMany(mappedBy = "especialista", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<RedSocial> redesSociales = new ArrayList<>();

    @SQLRestriction("activo = true")
    @Builder.Default
    @OneToMany(mappedBy = "especialista", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<EspecialistaServicio> servicios = new ArrayList<>();

    @Column
    private Integer valorTerapiaIndividualFonasa;

    @Column
    private Integer valorTerapiaIndividualIsapre;

    @Column
    private Integer valorTerapiaIndividualParticular;

    @Column
    private Integer valorTerapiaFamiliarFonasa;

    @Column
    private Integer valorTerapiaFamiliarIsapre;

    @Column
    private Integer valorTerapiaFamiliarParticular;
}
