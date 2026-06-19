package com.example.karma.patologia.services;

import com.example.karma.patologia.models.entities.PacientePatologia;
import com.example.karma.patologia.models.entities.Patologia;

import java.time.LocalDate;
import java.util.List;

public interface PatologiaService {

    List<Patologia> getAllActivas();

    Patologia getById(Long id);

    Patologia create(Patologia patologia);

    Patologia update(Long id, Patologia patologia);

    void delete(Long id);

    PacientePatologia asignarPatologia(String rutPaciente, Long idPatologia, LocalDate fechaDiagnostico, String observaciones);

    void removerPatologia(String rutPaciente, Long idPatologia);

    List<PacientePatologia> getPatologiasByPaciente(String rutPaciente);
}
