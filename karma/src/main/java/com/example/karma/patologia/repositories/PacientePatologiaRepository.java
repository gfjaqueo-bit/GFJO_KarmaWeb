package com.example.karma.patologia.repositories;

import com.example.karma.patologia.models.entities.PacientePatologia;
import com.example.karma.patologia.models.entities.PacientePatologiaId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PacientePatologiaRepository extends JpaRepository<PacientePatologia, PacientePatologiaId> {

    List<PacientePatologia> findByIdRutPaciente(String rutPaciente);

    List<PacientePatologia> findByIdIdPatologia(Long idPatologia);
}
