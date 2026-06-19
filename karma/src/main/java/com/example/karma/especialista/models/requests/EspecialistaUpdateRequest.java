package com.example.karma.especialista.models.requests;

import lombok.Data;

@Data
public class EspecialistaUpdateRequest {

    private String titulo;
    private String descripcionCorta;
    private String descripcionLarga;
    private Integer aniosExperiencia;
    private String fotoUrl;
    private Boolean activo;
}
