package com.example.karma.ubicacion.repositories;

import com.example.karma.ubicacion.models.entities.Comuna;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComunaRepository extends JpaRepository<Comuna, Long> {

    List<Comuna> findByCiudadIdCiudad(Long idCiudad);
}
