package com.example.karma.especialista.repositories;

import com.example.karma.especialista.models.entities.Plataforma;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PlataformaRepository extends JpaRepository<Plataforma, Long> {

    Optional<Plataforma> findByNombre(String nombre);
}
