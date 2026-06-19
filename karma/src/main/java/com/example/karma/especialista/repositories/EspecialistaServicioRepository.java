package com.example.karma.especialista.repositories;

import com.example.karma.especialista.models.entities.EspecialistaServicio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EspecialistaServicioRepository extends JpaRepository<EspecialistaServicio, Long> {

    List<EspecialistaServicio> findByEspecialistaId(Long especialistaId);

    Optional<EspecialistaServicio> findByEspecialistaIdAndServicioId(Long especialistaId, Long servicioId);
}
