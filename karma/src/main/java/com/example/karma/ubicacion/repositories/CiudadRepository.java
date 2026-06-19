package com.example.karma.ubicacion.repositories;

import com.example.karma.ubicacion.models.entities.Ciudad;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CiudadRepository extends JpaRepository<Ciudad, Long> {

    List<Ciudad> findByRegionIdRegion(Long idRegion);
}
