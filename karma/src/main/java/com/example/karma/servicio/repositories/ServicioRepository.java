package com.example.karma.servicio.repositories;

import com.example.karma.servicio.models.entities.Servicio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServicioRepository extends JpaRepository<Servicio, Long> {

    List<Servicio> findAllByActivoTrue();
}
