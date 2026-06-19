package com.example.karma.paciente.foto;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PacienteFotoRepository extends JpaRepository<PacienteFoto, Long> {
    Optional<PacienteFoto> findByUsuarioRut(String usuarioRut);
}
