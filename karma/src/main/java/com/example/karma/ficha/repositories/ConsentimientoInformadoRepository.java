package com.example.karma.ficha.repositories;

import com.example.karma.ficha.models.entities.ConsentimientoInformado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConsentimientoInformadoRepository extends JpaRepository<ConsentimientoInformado, Long> {

    List<ConsentimientoInformado> findByFichaClinicaIdFichaOrderByFechaFirmaDesc(Long idFicha);
}
