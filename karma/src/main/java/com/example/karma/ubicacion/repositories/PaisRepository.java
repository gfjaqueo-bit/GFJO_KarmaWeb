package com.example.karma.ubicacion.repositories;

import com.example.karma.ubicacion.models.entities.Pais;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaisRepository extends JpaRepository<Pais, Long> {

    Optional<Pais> findByNombrePais(String nombrePais);
}
