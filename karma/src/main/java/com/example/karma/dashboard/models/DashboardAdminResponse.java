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
public class DashboardAdminResponse {

    private long totalUsuarios;
    private long totalEspecialistas;
    private long totalPacientes;
    private long totalSesionesHoy;
    private long totalSesionesEsteMes;
    private BigDecimal ingresosEsteMes;
    private List<ServicioPopularDTO> serviciosMasAgendados;
}
