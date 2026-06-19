package com.example.karma.auth.models.requests;

import com.example.karma.especialista.models.requests.EspecialistaTarifaRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class RegisterEspecialistaRequest extends RegisterRequest {

    @NotBlank(message = "El título profesional es obligatorio")
    private String titulo;

    private String descripcionCorta;

    private String descripcionLarga;

    private Integer aniosExperiencia;

    @NotNull(message = "La configuración de tarifas es obligatoria")
    @Valid
    private EspecialistaTarifaRequest tarifa;
}
