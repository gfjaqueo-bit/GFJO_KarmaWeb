package com.example.karma.dashboard.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MesIngresoCoberturaDTO {

    private int mes;
    private String nombreMes;
    private Map<String, BigDecimal> ingresos;
}
