package com.example.karma.dashboard.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MesEspecialistasDTO {

    private int mes;
    private String nombreMes;
    private Map<String, Long> cantidades;
}
