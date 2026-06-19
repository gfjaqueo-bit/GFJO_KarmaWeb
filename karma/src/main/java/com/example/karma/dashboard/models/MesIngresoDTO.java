package com.example.karma.dashboard.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MesIngresoDTO {

    private int mes;
    private String nombreMes;
    private BigDecimal ingresos;
    private Double comparativaAnterior;
}
