package com.example.karma.usuario.repositories;

import com.example.karma.usuario.models.entities.EstadoCivil;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EstadoCivilRepository extends JpaRepository<EstadoCivil, Long> {

    Optional<EstadoCivil> findByNombre(String nombre);
}
