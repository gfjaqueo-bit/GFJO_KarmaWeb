package com.example.karma.ficha.models.requests;

import com.example.karma.ficha.models.enums.ModalidadAtencion;
import com.example.karma.ficha.models.enums.ModalidadIngreso;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FichaClinicaRequest {

    @NotBlank(message = "El RUT del paciente es obligatorio")
    private String rutPaciente;

    private Long idEspecialistaTratante;

    private String ocupacionPaciente;

    private String motivoConsulta;

    private String expectativasProceso;

    private ModalidadAtencion modalidadAtencion;

    private ModalidadIngreso modalidadIngreso;

    private String historialFamiliar;

    private String historialMedico;

    private String historialSocial;

    private String historialEscolarLaboral;

    private String antecedentesTratamientosPrevios;

    private String examenApariencia;

    private String examenConciencia;

    private String examenAnimo;

    private String examenAfecto;

    private String examenAtencion;

    private String examenOrientacion;

    private String examenMemoria;

    private String examenPensamiento;
}
