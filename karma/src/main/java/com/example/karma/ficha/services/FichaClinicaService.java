package com.example.karma.ficha.services;

import com.example.karma.ficha.models.entities.*;
import com.example.karma.ficha.models.requests.EvaluacionRiesgoRequest;
import com.example.karma.ficha.models.requests.FichaClinicaRequest;
import com.example.karma.ficha.models.requests.NotaSesionRequest;

import java.util.List;

public interface FichaClinicaService {

    FichaClinica crear(FichaClinicaRequest request);

    FichaClinica getById(Long id);

    FichaClinica getByPacienteRut(String rut);

    FichaClinica update(Long id, FichaClinicaRequest request);

    List<FichaClinica> getByEspecialista(Long especialistaId);

    NotaSesion agregarNota(Long idFicha, NotaSesionRequest request);

    EvaluacionRiesgo agregarEvaluacion(Long idFicha, EvaluacionRiesgoRequest request);

    List<NotaSesion> getNotasByFicha(Long idFicha);

    List<EvaluacionRiesgo> getEvaluacionesByFicha(Long idFicha);

    List<HistorialAtencionPsicologica> getHistorialByFicha(Long idFicha);
}
