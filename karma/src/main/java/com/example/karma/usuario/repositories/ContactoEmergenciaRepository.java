package com.example.karma.usuario.repositories;

import com.example.karma.usuario.models.entities.ContactoEmergencia;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactoEmergenciaRepository extends JpaRepository<ContactoEmergencia, Long> {
    boolean existsByUsuarioRut(String rut);
}
