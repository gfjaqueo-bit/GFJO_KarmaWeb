package com.example.karma.usuario.repositories;

import com.example.karma.usuario.models.entities.SexoBiologico;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SexoBiologicoRepository extends JpaRepository<SexoBiologico, Long> {
    Optional<SexoBiologico> findByNombre(String nombre);
}
