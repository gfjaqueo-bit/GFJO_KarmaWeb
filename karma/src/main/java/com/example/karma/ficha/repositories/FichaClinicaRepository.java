package com.example.karma.ficha.repositories;

import com.example.karma.ficha.models.entities.FichaClinica;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FichaClinicaRepository extends JpaRepository<FichaClinica, Long> {

    Optional<FichaClinica> findByPacienteRut(String rut);

    Optional<FichaClinica> findByNumeroFicha(String numeroFicha);

    List<FichaClinica> findByEspecialistaTratanteId(Long especialistaId);
}
