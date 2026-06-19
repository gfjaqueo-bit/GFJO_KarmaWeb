package com.example.karma.sesion.repositories;

import com.example.karma.sesion.models.entities.EstadoSesion;
import com.example.karma.sesion.models.entities.Sesion;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SesionRepository extends JpaRepository<Sesion, Long> {

    // LOAD type: keeps FetchType.EAGER on sub-entities (Especialista.servicios, etc.)
    // Only include ManyToOne/OneToOne LAZY paths here — never two @OneToMany at once (MultipleBagFetchException)
    @EntityGraph(attributePaths = {
        "paciente",
        "especialista",
        "especialista.usuario",
        "bloqueHorario",
        "especialistaServicio",
        "especialistaServicio.servicio"
    }, type = EntityGraph.EntityGraphType.LOAD)
    List<Sesion> findByPacienteRutOrderByFechaCreacionDesc(String rut);

    @EntityGraph(attributePaths = {
        "paciente",
        "especialista",
        "especialista.usuario",
        "bloqueHorario",
        "especialistaServicio",
        "especialistaServicio.servicio"
    }, type = EntityGraph.EntityGraphType.LOAD)
    List<Sesion> findByEspecialistaIdOrderByFechaCreacionDesc(Long especialistaId);

    @EntityGraph(attributePaths = {
        "paciente",
        "especialista",
        "especialista.usuario",
        "bloqueHorario",
        "especialistaServicio",
        "especialistaServicio.servicio"
    }, type = EntityGraph.EntityGraphType.LOAD)
    List<Sesion> findByEspecialistaIdAndEstadoInOrderByFechaCreacionDesc(Long especialistaId, List<EstadoSesion> estados);

    @EntityGraph(attributePaths = {
        "paciente",
        "especialista",
        "especialista.usuario",
        "bloqueHorario",
        "especialistaServicio",
        "especialistaServicio.servicio"
    }, type = EntityGraph.EntityGraphType.LOAD)
    List<Sesion> findAllByOrderByFechaCreacionDesc();

    @Override
    @EntityGraph(attributePaths = {
        "paciente",
        "especialista",
        "especialista.usuario",
        "bloqueHorario",
        "especialistaServicio",
        "especialistaServicio.servicio"
    }, type = EntityGraph.EntityGraphType.LOAD)
    Optional<Sesion> findById(Long id);

    long countByEspecialistaIdAndFechaCreacionBetween(Long especialistaId, LocalDateTime inicio, LocalDateTime fin);

    @Query("SELECT COALESCE(SUM(s.precioFinal), 0) FROM Sesion s WHERE s.especialista.id = :especialistaId AND s.estado IN ('COMPLETADA', 'CONFIRMADA') AND s.fechaCreacion BETWEEN :inicio AND :fin")
    BigDecimal sumIngresosByEspecialistaAndPeriodo(
            @Param("especialistaId") Long especialistaId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fin") LocalDateTime fin
    );

    @Query("SELECT COUNT(DISTINCT s.paciente.rut) FROM Sesion s WHERE s.especialista.id = :especialistaId")
    long countPacientesDistinctByEspecialistaId(@Param("especialistaId") Long especialistaId);

    @Query("SELECT COUNT(DISTINCT s.paciente.rut) FROM Sesion s WHERE s.especialista.id = :especialistaId AND s.fechaCreacion BETWEEN :inicio AND :fin")
    long countPacientesDistinctByEspecialistaIdAndPeriodo(
            @Param("especialistaId") Long especialistaId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fin") LocalDateTime fin);

    @Query("SELECT COALESCE(SUM(s.precioFinal), 0) FROM Sesion s WHERE s.estado IN ('COMPLETADA', 'CONFIRMADA') AND s.fechaCreacion BETWEEN :inicio AND :fin")
    BigDecimal sumIngresosGlobalesByPeriodo(@Param("inicio") LocalDateTime inicio, @Param("fin") LocalDateTime fin);

    long countByFechaCreacionBetween(LocalDateTime inicio, LocalDateTime fin);

    @Query("SELECT s.especialistaServicio.servicio.nombre, MONTH(s.fechaCreacion), COUNT(s) " +
           "FROM Sesion s " +
           "WHERE s.especialista.id = :especialistaId AND YEAR(s.fechaCreacion) = :anio " +
           "GROUP BY s.especialistaServicio.servicio.nombre, MONTH(s.fechaCreacion)")
    List<Object[]> countSesionesPorServicioYMes(
            @Param("especialistaId") Long especialistaId,
            @Param("anio") int anio);

    @EntityGraph(attributePaths = { "bloqueHorario" }, type = EntityGraph.EntityGraphType.LOAD)
    List<Sesion> findByEstado(EstadoSesion estado);

    @Query("SELECT s.tipoCobertura, MONTH(s.fechaCreacion), SUM(s.precioFinal) " +
           "FROM Sesion s " +
           "WHERE s.especialista.id = :especialistaId AND YEAR(s.fechaCreacion) = :anio " +
           "  AND s.estado IN ('COMPLETADA', 'CONFIRMADA') AND s.tipoCobertura IS NOT NULL " +
           "GROUP BY s.tipoCobertura, MONTH(s.fechaCreacion)")
    List<Object[]> sumIngresosPorCoberturaYMes(
            @Param("especialistaId") Long especialistaId,
            @Param("anio") int anio);

    // ── Admin dashboard charts ────────────────────────────────────────────────

    /** Ingresos globales del centro (solo COMPLETADA/CONFIRMADA) agrupados por mes. */
    @Query("SELECT MONTH(s.fechaCreacion), COALESCE(SUM(s.precioFinal), 0) " +
           "FROM Sesion s " +
           "WHERE s.estado IN ('COMPLETADA', 'CONFIRMADA') AND YEAR(s.fechaCreacion) = :anio " +
           "GROUP BY MONTH(s.fechaCreacion)")
    List<Object[]> sumIngresosGlobalesPorMes(@Param("anio") int anio);

    /** Cantidad de sesiones agrupadas por estado y mes para el año dado. */
    @Query("SELECT s.estado, MONTH(s.fechaCreacion), COUNT(s) " +
           "FROM Sesion s " +
           "WHERE YEAR(s.fechaCreacion) = :anio " +
           "GROUP BY s.estado, MONTH(s.fechaCreacion)")
    List<Object[]> countSesionesPorEstadoYMes(@Param("anio") int anio);

    /** IDs de especialistas ordenados por total de sesiones en el año (desc). */
    @Query("SELECT s.especialista.id, COUNT(s) " +
           "FROM Sesion s " +
           "WHERE YEAR(s.fechaCreacion) = :anio " +
           "GROUP BY s.especialista.id " +
           "ORDER BY COUNT(s) DESC")
    List<Object[]> findTopEspecialistasByAnio(@Param("anio") int anio);

    /** Cantidad de sesiones por especialista (filtrado por lista de IDs) y mes. */
    @Query("SELECT s.especialista.id, MONTH(s.fechaCreacion), COUNT(s) " +
           "FROM Sesion s " +
           "WHERE YEAR(s.fechaCreacion) = :anio AND s.especialista.id IN :ids " +
           "GROUP BY s.especialista.id, MONTH(s.fechaCreacion)")
    List<Object[]> countSesionesPorEspecialistaYMes(
            @Param("anio") int anio,
            @Param("ids") List<Long> ids);

    /** Cantidad de sesiones por servicio y mes para un conjunto de estados dado. */
    @Query("SELECT s.especialistaServicio.servicio.nombre, MONTH(s.fechaCreacion), COUNT(s) " +
           "FROM Sesion s " +
           "WHERE YEAR(s.fechaCreacion) = :anio AND s.estado IN :estados " +
           "GROUP BY s.especialistaServicio.servicio.nombre, MONTH(s.fechaCreacion)")
    List<Object[]> countServiciosGlobalesPorEstadoYMes(
            @Param("anio") int anio,
            @Param("estados") List<EstadoSesion> estados);

    /** Total de sesiones por nombre de servicio (global, todos los años) — para KPIs admin. */
    @Query("SELECT s.especialistaServicio.servicio.nombre, COUNT(s) " +
           "FROM Sesion s " +
           "GROUP BY s.especialistaServicio.servicio.nombre " +
           "ORDER BY COUNT(s) DESC")
    List<Object[]> countGlobalesPorServicio();
}
