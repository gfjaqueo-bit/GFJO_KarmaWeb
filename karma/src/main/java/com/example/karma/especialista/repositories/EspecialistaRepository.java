package com.example.karma.especialista.repositories;

import com.example.karma.especialista.models.entities.Especialista;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface EspecialistaRepository extends JpaRepository<Especialista, Long> {

    List<Especialista> findAllByActivoTrue();

    Optional<Especialista> findByUsuarioRut(String rut);

    @Query("SELECT e FROM Especialista e JOIN FETCH e.usuario WHERE e.activo = true")
    List<Especialista> findAllActivosConUsuario();
}
