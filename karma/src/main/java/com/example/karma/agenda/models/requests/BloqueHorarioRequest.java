package com.example.karma.agenda.models.requests;

import com.example.karma.agenda.models.entities.EstadoBloque;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class BloqueHorarioRequest {

    @NotNull(message = "La fecha es obligatoria")
    @FutureOrPresent(message = "La fecha no puede ser en el pasado")
    private LocalDate fecha;

    @NotNull(message = "La hora de inicio es obligatoria")
    private LocalTime horaInicio;

    @NotNull(message = "La hora de fin es obligatoria")
    private LocalTime horaFin;

    private EstadoBloque estado;

    private String modalidad;
    private String tipoAtencion;
    private Boolean aceptaFonasa;
    private Integer precioFonasa;
    private Boolean aceptaIsapre;
    private Integer precioIsapre;
    private Boolean aceptaParticular;
    private Integer precioParticular;
}
