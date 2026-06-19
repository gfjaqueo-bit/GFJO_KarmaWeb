package com.example.karma.usuario.repositories;

import com.example.karma.usuario.models.entities.UsuarioTelefono;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UsuarioTelefonoRepository extends JpaRepository<UsuarioTelefono, Long> {

    List<UsuarioTelefono> findByUsuarioRut(String rut);
}
