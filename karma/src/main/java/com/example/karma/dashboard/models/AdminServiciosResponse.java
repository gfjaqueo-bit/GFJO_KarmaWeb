package com.example.karma.dashboard.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminServiciosResponse {

    /** Sesiones agendadas (todos los estados) por servicio y mes. */
    private List<MesPorServicioDTO> agendadasPorMes;

    /** Sesiones completadas por servicio y mes. */
    private List<MesPorServicioDTO> completadasPorMes;
}
