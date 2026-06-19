package com.example.karma.agenda.repositories;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.agenda.models.entities.EstadoBloque;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface BloqueHorarioRepository extends JpaRepository<BloqueHorario, Long> {

    List<BloqueHorario> findByEspecialistaIdAndEstado(Long especialistaId, EstadoBloque estado);

    List<BloqueHorario> findByEspecialistaIdAndFechaGreaterThanEqual(Long especialistaId, LocalDate fecha);

    List<BloqueHorario> findByEspecialistaId(Long especialistaId);

    List<BloqueHorario> findByEspecialistaIdAndFecha(Long especialistaId, LocalDate fecha);

    boolean existsByEspecialistaIdAndFechaAndHoraInicioLessThanAndHoraFinGreaterThan(
            Long especialistaId, LocalDate fecha,
            LocalTime horaFin, LocalTime horaInicio
    );

    @Query("SELECT DISTINCT b.especialista.id FROM BloqueHorario b " +
           "WHERE b.estado = 'LIBRE' AND b.fecha >= :desde")
    List<Long> findEspecialistaIdsConBloquesLibres(@Param("desde") LocalDate desde);

    @Query("SELECT DISTINCT b.especialista.id FROM BloqueHorario b " +
           "WHERE b.estado = 'LIBRE' AND b.fecha = :fecha " +
           "AND b.horaInicio >= :horaMin AND b.horaInicio < :horaMax")
    List<Long> findEspecialistaIdsDisponiblesEnHorario(
            @Param("fecha") LocalDate fecha,
            @Param("horaMin") LocalTime horaMin,
            @Param("horaMax") LocalTime horaMax
    );

    @Query("SELECT DISTINCT b.especialista.id FROM BloqueHorario b " +
           "WHERE b.estado = 'LIBRE' AND b.fecha = :fecha")
    List<Long> findEspecialistaIdsDisponiblesEnDia(@Param("fecha") LocalDate fecha);

    @Query("SELECT b FROM BloqueHorario b WHERE b.estado = 'LIBRE' " +
           "AND (b.fecha < :hoy OR (b.fecha = :hoy AND b.horaFin <= :ahoraHora))")
    List<BloqueHorario> findBloquesLibresVencidos(
            @Param("hoy") LocalDate hoy,
            @Param("ahoraHora") LocalTime ahoraHora
    );

    long countByEstadoAndFechaLessThan(EstadoBloque estado, LocalDate fecha);
}
