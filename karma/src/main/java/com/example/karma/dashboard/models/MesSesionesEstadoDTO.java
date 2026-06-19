package com.example.karma.dashboard.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MesSesionesEstadoDTO {

    private int mes;
    private String nombreMes;
    private long agendadas;
    private long completadas;
    private long canceladas;
}
