package com.example.karma.dashboard.services;

import com.example.karma.dashboard.models.*;
import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.sesion.models.entities.EstadoSesion;
import com.example.karma.sesion.repositories.SesionRepository;
import com.example.karma.usuario.models.entities.Rol;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.RolRepository;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final SesionRepository sesionRepository;
    private final UsuarioRepository usuarioRepository;
    private final EspecialistaRepository especialistaRepository;
    private final RolRepository rolRepository;

    private static final String[] MESES = {
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    };

    @Override
    public DashboardEspecialistaResponse getEstadisticasEspecialista(Authentication authentication, int anio) {
        Usuario usuario = usuarioRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        Especialista especialista = especialistaRepository.findByUsuarioRut(usuario.getRut())
                .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));

        int anioConsulta = (anio > 0) ? anio : LocalDate.now().getYear();
        int mesActual = LocalDate.now().getMonthValue();
        int anioActual = LocalDate.now().getYear();

        long totalPacientes = sesionRepository.countPacientesDistinctByEspecialistaId(especialista.getId());

        LocalDateTime inicioMes = LocalDateTime.of(anioActual, mesActual, 1, 0, 0);
        LocalDateTime finMes = inicioMes.plusMonths(1).minusSeconds(1);

        long pacientesEsteMes = sesionRepository.countPacientesDistinctByEspecialistaIdAndPeriodo(
                especialista.getId(), inicioMes, finMes);
        long sesionesEsteMes = sesionRepository.countByEspecialistaIdAndFechaCreacionBetween(
                especialista.getId(), inicioMes, finMes);
        BigDecimal ingresosEsteMes = sesionRepository.sumIngresosByEspecialistaAndPeriodo(
                especialista.getId(), inicioMes, finMes);

        List<MesIngresoDTO> ingresosPorMes = new ArrayList<>();
        List<MesPacientesDTO> pacientesPorMes = new ArrayList<>();

        BigDecimal ingresoMesAnterior = BigDecimal.ZERO;

        for (int mes = 1; mes <= 12; mes++) {
            LocalDateTime inicio = LocalDateTime.of(anioConsulta, mes, 1, 0, 0);
            LocalDateTime fin = inicio.plusMonths(1).minusSeconds(1);

            BigDecimal ingresos = sesionRepository.sumIngresosByEspecialistaAndPeriodo(
                    especialista.getId(), inicio, fin);
            if (ingresos == null) ingresos = BigDecimal.ZERO;

            long cantidad = sesionRepository.countByEspecialistaIdAndFechaCreacionBetween(
                    especialista.getId(), inicio, fin);

            Double comparativa = null;
            if (mes > 1 && ingresoMesAnterior.compareTo(BigDecimal.ZERO) > 0) {
                comparativa = ingresos.subtract(ingresoMesAnterior)
                        .divide(ingresoMesAnterior, 4, java.math.RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .doubleValue();
            }

            ingresosPorMes.add(MesIngresoDTO.builder()
                    .mes(mes)
                    .nombreMes(MESES[mes - 1])
                    .ingresos(ingresos)
                    .comparativaAnterior(comparativa)
                    .build());

            pacientesPorMes.add(MesPacientesDTO.builder()
                    .mes(mes)
                    .nombreMes(MESES[mes - 1])
                    .cantidad((int) cantidad)
                    .build());

            ingresoMesAnterior = ingresos;
        }

        BigDecimal totalIngresos = ingresosPorMes.stream()
                .map(MesIngresoDTO::getIngresos)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<MesPorServicioDTO> sesionesPorServicio = buildSesionesPorServicio(especialista.getId(), anioConsulta);
        List<MesIngresoCoberturaDTO> ingresosPorCobertura = buildIngresosPorCobertura(especialista.getId(), anioConsulta);

        return DashboardEspecialistaResponse.builder()
                .totalPacientes(totalPacientes)
                .pacientesEsteMes(pacientesEsteMes)
                .totalIngresos(totalIngresos)
                .sesionesEsteMes(sesionesEsteMes)
                .ingresosEsteMes(ingresosEsteMes != null ? ingresosEsteMes : BigDecimal.ZERO)
                .ingresosPorMes(ingresosPorMes)
                .pacientesPorMes(pacientesPorMes)
                .sesionesPorServicio(sesionesPorServicio)
                .ingresosPorCobertura(ingresosPorCobertura)
                .build();
    }

    private List<MesIngresoCoberturaDTO> buildIngresosPorCobertura(Long especialistaId, int anio) {
        List<Object[]> rows = sesionRepository.sumIngresosPorCoberturaYMes(especialistaId, anio);

        Map<Integer, Map<String, BigDecimal>> mesMap = new LinkedHashMap<>();
        for (int m = 1; m <= 12; m++) mesMap.put(m, new LinkedHashMap<>());

        for (Object[] row : rows) {
            String cobertura = (String) row[0];
            int mes = ((Number) row[1]).intValue();
            BigDecimal ingreso = row[2] != null
                    ? new BigDecimal(row[2].toString())
                    : BigDecimal.ZERO;
            mesMap.get(mes).put(cobertura, ingreso);
        }

        List<MesIngresoCoberturaDTO> result = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            result.add(MesIngresoCoberturaDTO.builder()
                    .mes(m)
                    .nombreMes(MESES[m - 1])
                    .ingresos(mesMap.get(m))
                    .build());
        }
        return result;
    }

    private List<MesPorServicioDTO> buildSesionesPorServicio(Long especialistaId, int anio) {
        List<Object[]> rows = sesionRepository.countSesionesPorServicioYMes(especialistaId, anio);

        // Build: mes -> servicio -> count
        Map<Integer, Map<String, Long>> mesServicioMap = new LinkedHashMap<>();
        for (int m = 1; m <= 12; m++) mesServicioMap.put(m, new LinkedHashMap<>());

        for (Object[] row : rows) {
            String servicio = (String) row[0];
            int mes = ((Number) row[1]).intValue();
            long count = ((Number) row[2]).longValue();
            mesServicioMap.get(mes).put(servicio, count);
        }

        List<MesPorServicioDTO> result = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            result.add(MesPorServicioDTO.builder()
                    .mes(m)
                    .nombreMes(MESES[m - 1])
                    .cantidades(mesServicioMap.get(m))
                    .build());
        }
        return result;
    }

    @Override
    public DashboardAdminResponse getEstadisticasAdmin() {
        long totalUsuarios = usuarioRepository.count();

        Rol rolEspecialista = rolRepository.findByNombre("ESPECIALISTA")
                .orElseThrow(() -> new ResourceNotFoundException("Rol ESPECIALISTA no encontrado"));
        Rol rolPaciente = rolRepository.findByNombre("PACIENTE")
                .orElseThrow(() -> new ResourceNotFoundException("Rol PACIENTE no encontrado"));

        long totalEspecialistas = usuarioRepository.findAllByRol(rolEspecialista).size();
        long totalPacientes = usuarioRepository.findAllByRol(rolPaciente).size();

        LocalDate hoy = LocalDate.now();
        LocalDateTime inicioHoy = hoy.atStartOfDay();
        LocalDateTime finHoy = hoy.atTime(23, 59, 59);

        LocalDateTime inicioMes = LocalDateTime.of(hoy.getYear(), hoy.getMonthValue(), 1, 0, 0);
        LocalDateTime finMes = inicioMes.plusMonths(1).minusSeconds(1);

        long sesionesHoy = sesionRepository.countByFechaCreacionBetween(inicioHoy, finHoy);
        long sesionesEsteMes = sesionRepository.countByFechaCreacionBetween(inicioMes, finMes);
        BigDecimal ingresosEsteMes = sesionRepository.sumIngresosGlobalesByPeriodo(inicioMes, finMes);

        List<ServicioPopularDTO> serviciosMasAgendados = sesionRepository.countGlobalesPorServicio()
                .stream()
                .limit(5)
                .map(row -> ServicioPopularDTO.builder()
                        .nombreServicio((String) row[0])
                        .totalSesiones(((Number) row[1]).longValue())
                        .build())
                .collect(Collectors.toList());

        return DashboardAdminResponse.builder()
                .totalUsuarios(totalUsuarios)
                .totalEspecialistas(totalEspecialistas)
                .totalPacientes(totalPacientes)
                .totalSesionesHoy(sesionesHoy)
                .totalSesionesEsteMes(sesionesEsteMes)
                .ingresosEsteMes(ingresosEsteMes != null ? ingresosEsteMes : BigDecimal.ZERO)
                .serviciosMasAgendados(serviciosMasAgendados)
                .build();
    }

    // ── Nuevos endpoints del dashboard admin ─────────────────────────────────

    @Override
    public AdminIngresosResponse getIngresosAdmin(int anio) {
        int anioConsulta = (anio > 0) ? anio : LocalDate.now().getYear();

        List<Object[]> rows = sesionRepository.sumIngresosGlobalesPorMes(anioConsulta);

        // mes → ingresos
        Map<Integer, BigDecimal> mesMap = new HashMap<>();
        for (Object[] row : rows) {
            int mes      = ((Number) row[0]).intValue();
            BigDecimal v = row[1] != null ? new BigDecimal(row[1].toString()) : BigDecimal.ZERO;
            mesMap.put(mes, v);
        }

        List<MesIngresoDTO> ingresosPorMes = new ArrayList<>();
        BigDecimal anterior = BigDecimal.ZERO;
        for (int m = 1; m <= 12; m++) {
            BigDecimal ingresos = mesMap.getOrDefault(m, BigDecimal.ZERO);

            Double comparativa = null;
            if (m > 1 && anterior.compareTo(BigDecimal.ZERO) > 0) {
                comparativa = ingresos.subtract(anterior)
                        .divide(anterior, 4, java.math.RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .doubleValue();
            }

            ingresosPorMes.add(MesIngresoDTO.builder()
                    .mes(m)
                    .nombreMes(MESES[m - 1])
                    .ingresos(ingresos)
                    .comparativaAnterior(comparativa)
                    .build());

            anterior = ingresos;
        }

        return AdminIngresosResponse.builder()
                .ingresosPorMes(ingresosPorMes)
                .build();
    }

    @Override
    public AdminSesionesResponse getSesionesAdmin(int anio) {
        int anioConsulta = (anio > 0) ? anio : LocalDate.now().getYear();

        List<Object[]> rows = sesionRepository.countSesionesPorEstadoYMes(anioConsulta);

        // mes → { estado → count }
        Map<Integer, Map<String, Long>> mesEstadoMap = new HashMap<>();
        for (int m = 1; m <= 12; m++) mesEstadoMap.put(m, new HashMap<>());

        for (Object[] row : rows) {
            String estado = row[0].toString();
            int    mes    = ((Number) row[1]).intValue();
            long   count  = ((Number) row[2]).longValue();
            mesEstadoMap.get(mes).put(estado, count);
        }

        List<MesSesionesEstadoDTO> sesionesPorMes = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            Map<String, Long> e = mesEstadoMap.get(m);
            long agendadas  = e.getOrDefault("PENDIENTE",   0L) + e.getOrDefault("CONFIRMADA", 0L);
            long completadas = e.getOrDefault("COMPLETADA", 0L);
            long canceladas  = e.getOrDefault("CANCELADA",  0L) + e.getOrDefault("CADUCADA",   0L);

            sesionesPorMes.add(MesSesionesEstadoDTO.builder()
                    .mes(m)
                    .nombreMes(MESES[m - 1])
                    .agendadas(agendadas)
                    .completadas(completadas)
                    .canceladas(canceladas)
                    .build());
        }

        return AdminSesionesResponse.builder()
                .sesionesPorMes(sesionesPorMes)
                .build();
    }

    @Override
    public AdminTopEspecialistasResponse getTopEspecialistasAdmin(int anio) {
        int anioConsulta = (anio > 0) ? anio : LocalDate.now().getYear();

        // 1. Obtener top 3 IDs ordenados por total de sesiones
        List<Object[]> topRows = sesionRepository.findTopEspecialistasByAnio(anioConsulta);
        List<Long> top3Ids = topRows.stream()
                .limit(3)
                .map(r -> ((Number) r[0]).longValue())
                .collect(Collectors.toList());

        if (top3Ids.isEmpty()) {
            return AdminTopEspecialistasResponse.builder()
                    .top3(Collections.emptyList())
                    .datos(Collections.emptyList())
                    .build();
        }

        // 2. Cargar nombres en el mismo orden
        List<String> top3Nombres = top3Ids.stream()
                .map(id -> especialistaRepository.findById(id)
                        .map(esp -> esp.getUsuario().getPriNombreUsuario()
                                + " " + esp.getUsuario().getPriApellidoUsuario())
                        .orElse("Especialista " + id))
                .collect(Collectors.toList());

        // 3. Contar sesiones por especialista y mes
        List<Object[]> detalle = sesionRepository.countSesionesPorEspecialistaYMes(anioConsulta, top3Ids);

        // especialistaId → mes → count
        Map<Long, Map<Integer, Long>> idMesMap = new HashMap<>();
        for (Long id : top3Ids) idMesMap.put(id, new HashMap<>());

        for (Object[] row : detalle) {
            long   id    = ((Number) row[0]).longValue();
            int    mes   = ((Number) row[1]).intValue();
            long   count = ((Number) row[2]).longValue();
            idMesMap.get(id).put(mes, count);
        }

        // 4. Construir lista mes a mes
        List<MesEspecialistasDTO> datos = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            Map<String, Long> cantidades = new LinkedHashMap<>();
            for (int i = 0; i < top3Ids.size(); i++) {
                Long   id     = top3Ids.get(i);
                String nombre = top3Nombres.get(i);
                cantidades.put(nombre, idMesMap.get(id).getOrDefault(m, 0L));
            }
            datos.add(MesEspecialistasDTO.builder()
                    .mes(m)
                    .nombreMes(MESES[m - 1])
                    .cantidades(cantidades)
                    .build());
        }

        return AdminTopEspecialistasResponse.builder()
                .top3(top3Nombres)
                .datos(datos)
                .build();
    }

    @Override
    public AdminServiciosResponse getServiciosAdmin(int anio) {
        int anioConsulta = (anio > 0) ? anio : LocalDate.now().getYear();

        // Agendadas = todos los estados
        List<EstadoSesion> todosLosEstados = List.of(
                EstadoSesion.PENDIENTE, EstadoSesion.CONFIRMADA,
                EstadoSesion.COMPLETADA, EstadoSesion.CANCELADA, EstadoSesion.CADUCADA);

        // Completadas = solo COMPLETADA
        List<EstadoSesion> soloCompletada = List.of(EstadoSesion.COMPLETADA);

        List<MesPorServicioDTO> agendadasPorMes  = buildServiciosDesdeRows(
                sesionRepository.countServiciosGlobalesPorEstadoYMes(anioConsulta, todosLosEstados));
        List<MesPorServicioDTO> completadasPorMes = buildServiciosDesdeRows(
                sesionRepository.countServiciosGlobalesPorEstadoYMes(anioConsulta, soloCompletada));

        return AdminServiciosResponse.builder()
                .agendadasPorMes(agendadasPorMes)
                .completadasPorMes(completadasPorMes)
                .build();
    }

    private List<MesPorServicioDTO> buildServiciosDesdeRows(List<Object[]> rows) {
        Map<Integer, Map<String, Long>> mesServicioMap = new LinkedHashMap<>();
        for (int m = 1; m <= 12; m++) mesServicioMap.put(m, new LinkedHashMap<>());

        for (Object[] row : rows) {
            String servicio = (String) row[0];
            int    mes      = ((Number) row[1]).intValue();
            long   count    = ((Number) row[2]).longValue();
            mesServicioMap.get(mes).put(servicio, count);
        }

        List<MesPorServicioDTO> result = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            result.add(MesPorServicioDTO.builder()
                    .mes(m)
                    .nombreMes(MESES[m - 1])
                    .cantidades(mesServicioMap.get(m))
                    .build());
        }
        return result;
    }
}
