package com.example.karma.ficha.repositories;

import com.example.karma.ficha.models.entities.HojaDerivacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HojaDerivacionRepository extends JpaRepository<HojaDerivacion, Long> {

    List<HojaDerivacion> findByFichaClinicaIdFichaOrderByFechaDerivacionDesc(Long idFicha);
}
