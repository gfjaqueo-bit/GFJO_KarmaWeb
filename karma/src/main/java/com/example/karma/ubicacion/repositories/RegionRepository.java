package com.example.karma.ubicacion.repositories;

import com.example.karma.ubicacion.models.entities.Region;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RegionRepository extends JpaRepository<Region, Long> {

    List<Region> findByPaisIdPais(Long idPais);
}
