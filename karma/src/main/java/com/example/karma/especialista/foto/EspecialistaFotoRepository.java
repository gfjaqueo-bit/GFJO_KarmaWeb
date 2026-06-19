package com.example.karma.especialista.foto;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EspecialistaFotoRepository extends JpaRepository<EspecialistaFoto, Long> {

    Optional<EspecialistaFoto> findByEspecialistaId(Long especialistaId);
}
