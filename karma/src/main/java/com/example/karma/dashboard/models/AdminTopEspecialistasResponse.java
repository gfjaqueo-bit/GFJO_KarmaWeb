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
public class AdminTopEspecialistasResponse {

    /** Nombres de los 3 especialistas con más atenciones en el año, ordenados 1°→3°. */
    private List<String> top3;

    /** Una entrada por mes; cada cantidades map tiene { nombreEspecialista → nroAtenciones }. */
    private List<MesEspecialistasDTO> datos;
}
