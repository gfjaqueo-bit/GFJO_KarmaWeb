package com.example.karma.agenda.models.requests;

import com.example.karma.agenda.models.entities.EstadoBloque;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BloqueUpdateRequest {

    @NotNull(message = "El estado es obligatorio")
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
