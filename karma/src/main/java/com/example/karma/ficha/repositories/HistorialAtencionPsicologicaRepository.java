package com.example.karma.ficha.repositories;

import com.example.karma.ficha.models.entities.HistorialAtencionPsicologica;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistorialAtencionPsicologicaRepository extends JpaRepository<HistorialAtencionPsicologica, Long> {

    List<HistorialAtencionPsicologica> findByFichaClinicaIdFichaOrderByFechaInicioDesc(Long idFicha);
}
