package com.example.karma.ficha.repositories;

import com.example.karma.ficha.models.entities.ProtocoloConfidencialidad;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProtocoloConfidencialidadRepository extends JpaRepository<ProtocoloConfidencialidad, Long> {

    List<ProtocoloConfidencialidad> findByFichaClinicaIdFichaOrderByFechaDesc(Long idFicha);
}
