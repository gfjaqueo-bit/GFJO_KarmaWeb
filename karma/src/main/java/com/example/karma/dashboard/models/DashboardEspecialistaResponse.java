package com.example.karma.dashboard.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardEspecialistaResponse {

    private long totalPacientes;
    private long pacientesEsteMes;
    private BigDecimal totalIngresos;
    private long sesionesEsteMes;
    private BigDecimal ingresosEsteMes;
    private List<MesIngresoDTO> ingresosPorMes;
    private List<MesPacientesDTO> pacientesPorMes;
    private List<MesPorServicioDTO> sesionesPorServicio;
    private List<MesIngresoCoberturaDTO> ingresosPorCobertura;
}
