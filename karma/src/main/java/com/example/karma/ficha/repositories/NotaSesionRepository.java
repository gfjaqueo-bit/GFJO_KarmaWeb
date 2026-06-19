package com.example.karma.ficha.repositories;

import com.example.karma.ficha.models.entities.NotaSesion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotaSesionRepository extends JpaRepository<NotaSesion, Long> {

    List<NotaSesion> findByFichaClinicaIdFichaOrderByFechaNotaDesc(Long idFicha);
}
