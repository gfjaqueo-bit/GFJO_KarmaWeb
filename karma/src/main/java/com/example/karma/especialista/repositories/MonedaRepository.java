package com.example.karma.especialista.repositories;

import com.example.karma.especialista.models.entities.Moneda;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MonedaRepository extends JpaRepository<Moneda, Long> {

    Optional<Moneda> findByCodigo(String codigo);
}
