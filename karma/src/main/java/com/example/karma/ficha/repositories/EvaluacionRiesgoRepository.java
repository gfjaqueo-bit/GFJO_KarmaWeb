package com.example.karma.ficha.repositories;

import com.example.karma.ficha.models.entities.EvaluacionRiesgo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EvaluacionRiesgoRepository extends JpaRepository<EvaluacionRiesgo, Long> {

    List<EvaluacionRiesgo> findByFichaClinicaIdFichaOrderByFechaObservacionDesc(Long idFicha);
}
