package com.example.karma.config;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.agenda.models.entities.EstadoBloque;
import com.example.karma.agenda.repositories.BloqueHorarioRepository;
import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.models.entities.EspecialistaServicio;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.especialista.repositories.EspecialistaServicioRepository;
import com.example.karma.sesion.models.entities.EstadoSesion;
import com.example.karma.sesion.models.entities.Sesion;
import com.example.karma.sesion.repositories.SesionRepository;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Component
@Order(2)
@RequiredArgsConstructor
@Slf4j
public class HistoricalDataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final EspecialistaRepository especialistaRepository;
    private final EspecialistaServicioRepository especialistaServicioRepository;
    private final BloqueHorarioRepository bloqueHorarioRepository;
    private final SesionRepository sesionRepository;

    private static final LocalDate INICIO_HIST = LocalDate.of(2023, 1, 2);
    private static final LocalDate FIN_HIST    = LocalDate.of(2026, 6, 17);
    private static final LocalDate INICIO_FUT  = LocalDate.of(2026, 6, 18);
    private static final LocalDate FIN_FUT     = LocalDate.of(2026, 12, 31);

    private static final Set<MonthDay> FERIADOS = Set.of(
        MonthDay.of(1, 1), MonthDay.of(5, 1),
        MonthDay.of(9, 18), MonthDay.of(9, 19), MonthDay.of(12, 25)
    );

    private static final Set<MonthDay> PRE_FERIADOS = Set.of(
        MonthDay.of(12, 31), MonthDay.of(4, 30),
        MonthDay.of(9, 17), MonthDay.of(12, 24)
    );

    // 2 semanas consecutivas de vacaciones por año, misma fecha cada año
    private static final Map<String, MonthDay> VACACIONES = Map.of(
        "15415509-0", MonthDay.of(1, 15),
        "9046104-4",  MonthDay.of(6, 30),
        "19832515-5", MonthDay.of(2, 3),
        "20111157-9", MonthDay.of(7, 7),
        "16037263-K", MonthDay.of(7, 14),
        "20722968-7", MonthDay.of(1, 8),
        "20361946-4", MonthDay.of(7, 21),
        "13555737-4", MonthDay.of(2, 10),
        "12669519-5", MonthDay.of(6, 23)
    );

    private static final Set<String> TRABAJA_SABADO = Set.of("9046104-4", "13555737-4");

    // Solo la asignación: paciente → especialista, cobertura, modalidad, servicio
    private record PatientAssignment(
        String rut, String espRut, String cobertura, String modalidad, int servicioIdx
    ) {}

    // ─────────────────────────────────────────────────────────────────────────
    // Entry point
    // ─────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public void run(String... args) {
        LocalDateTime inicio2023 = LocalDate.of(2023, 1, 1).atStartOfDay();
        LocalDateTime fin2024    = LocalDate.of(2024, 1, 1).atStartOfDay();
        long sesionesCont = sesionRepository.countByFechaCreacionBetween(inicio2023, fin2024);

        if (sesionesCont > 0) {
            long libresVencidos = bloqueHorarioRepository
                    .countByEstadoAndFechaLessThan(EstadoBloque.LIBRE, LocalDate.now());
            if (libresVencidos == 0) {
                log.info("HistoricalDataSeeder: datos existentes y actualizados, omitiendo.");
                return;
            }
            log.info("HistoricalDataSeeder: {} bloques LIBRE vencidos detectados — re-sembrando...", libresVencidos);
        }

        log.info("HistoricalDataSeeder: limpiando datos existentes...");
        sesionRepository.deleteAllInBatch();
        bloqueHorarioRepository.deleteAllInBatch();
        log.info("HistoricalDataSeeder: iniciando carga de datos históricos...");

        List<PatientAssignment> assignments = buildPatientAssignments();
        Map<String, Usuario> pacientesMap = loadPacientes(assignments);

        if (pacientesMap.isEmpty()) {
            log.warn("HistoricalDataSeeder: no se encontraron pacientes en la BD. " +
                     "Verifique que DataInitializer (@Order 1) haya ejecutado correctamente.");
            return;
        }
        log.info("HistoricalDataSeeder: {} de {} pacientes encontrados en BD.",
                 pacientesMap.size(), assignments.size());

        Map<String, Especialista> espMap = especialistaRepository.findAll().stream()
            .collect(Collectors.toMap(e -> e.getUsuario().getRut(), e -> e));

        Map<String, List<EspecialistaServicio>> serviciosMap = new HashMap<>();
        for (Especialista e : espMap.values()) {
            serviciosMap.put(e.getUsuario().getRut(),
                especialistaServicioRepository.findByEspecialistaId(e.getId()));
        }

        Map<String, String>       coberturaPorPac = new HashMap<>();
        Map<String, String>       modalidadPorPac = new HashMap<>();
        Map<String, Integer>      srvIdxPorPac    = new HashMap<>();
        Map<String, List<String>> pacPorEsp       = new HashMap<>();

        for (PatientAssignment a : assignments) {
            coberturaPorPac.put(a.rut(), a.cobertura());
            modalidadPorPac.put(a.rut(), a.modalidad());
            srvIdxPorPac.put(a.rut(), a.servicioIdx());
            pacPorEsp.computeIfAbsent(a.espRut(), k -> new ArrayList<>()).add(a.rut());
        }

        Map<String, List<LocalTime>> schedules = buildSchedules();

        seedBloques(INICIO_HIST, FIN_HIST, espMap, serviciosMap, pacPorEsp,
                    coberturaPorPac, modalidadPorPac, srvIdxPorPac, pacientesMap, schedules, true);

        seedBloques(INICIO_FUT, FIN_FUT, espMap, serviciosMap, pacPorEsp,
                    coberturaPorPac, modalidadPorPac, srvIdxPorPac, pacientesMap, schedules, false);

        log.info("HistoricalDataSeeder: completado exitosamente.");
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Carga de pacientes desde la BD (creados por DataInitializer @Order 1)
    // ─────────────────────────────────────────────────────────────────────────

    private Map<String, Usuario> loadPacientes(List<PatientAssignment> assignments) {
        Map<String, Usuario> result = new HashMap<>();
        for (PatientAssignment a : assignments) {
            usuarioRepository.findById(a.rut()).ifPresent(u -> result.put(a.rut(), u));
        }
        return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Generación de bloques (compartido para histórico y futuro)
    // ─────────────────────────────────────────────────────────────────────────

    private void seedBloques(
            LocalDate inicio, LocalDate fin,
            Map<String, Especialista> espMap,
            Map<String, List<EspecialistaServicio>> serviciosMap,
            Map<String, List<String>> pacPorEsp,
            Map<String, String> coberturaPorPac,
            Map<String, String> modalidadPorPac,
            Map<String, Integer> srvIdxPorPac,
            Map<String, Usuario> pacientesMap,
            Map<String, List<LocalTime>> schedules,
            boolean esHistorico) {

        List<BloqueHorario> batchBloques  = new ArrayList<>();
        List<Sesion>        batchSesiones = new ArrayList<>();
        Map<String, Integer> blockCounters = new HashMap<>();

        LocalDate fecha = inicio;
        while (!fecha.isAfter(fin)) {
            DayOfWeek dow = fecha.getDayOfWeek();
            if (dow == DayOfWeek.SUNDAY) { fecha = fecha.plusDays(1); continue; }

            MonthDay md           = MonthDay.of(fecha.getMonthValue(), fecha.getDayOfMonth());
            boolean  esFeriado    = FERIADOS.contains(md);
            boolean  esPreFeriado = PRE_FERIADOS.contains(md);

            if (!esFeriado) {
                for (Map.Entry<String, List<LocalTime>> entry : schedules.entrySet()) {
                    String          espRut = entry.getKey();
                    List<LocalTime> base   = entry.getValue();
                    Especialista    esp    = espMap.get(espRut);
                    if (esp == null) continue;

                    boolean esSabado = (dow == DayOfWeek.SATURDAY);
                    if (esSabado && !TRABAJA_SABADO.contains(espRut)) continue;

                    boolean esVacacion = isEnVacacion(espRut, fecha);

                    List<LocalTime> bloquesDelDia;
                    if (esSabado) {
                        bloquesDelDia = base.subList(0, Math.min(4, base.size()));
                    } else if (esPreFeriado) {
                        bloquesDelDia = base.stream()
                            .filter(t -> !t.isAfter(LocalTime.of(13, 0)))
                            .collect(Collectors.toList());
                    } else {
                        bloquesDelDia = base;
                    }

                    boolean necesitaAlmuerzo = bloquesDelDia.size() > 5;

                    if (esVacacion) {
                        for (LocalTime t : bloquesDelDia) {
                            batchBloques.add(bloqueSimple(esp, fecha, t, EstadoBloque.BLOQUEADO));
                        }
                        if (necesitaAlmuerzo) {
                            batchBloques.add(bloqueSimple(esp, fecha, LocalTime.of(13, 0), EstadoBloque.BLOQUEADO));
                        }
                    } else {
                        if (necesitaAlmuerzo) {
                            batchBloques.add(bloqueSimple(esp, fecha, LocalTime.of(13, 0), EstadoBloque.BLOQUEADO));
                        }

                        List<String>              pacientes = pacPorEsp.getOrDefault(espRut, List.of());
                        List<EspecialistaServicio> servicios = serviciosMap.getOrDefault(espRut, List.of());
                        int cnt = blockCounters.getOrDefault(espRut, 0);

                        for (LocalTime horaInicio : bloquesDelDia) {
                            boolean crearSesion = esHistorico
                                && !pacientes.isEmpty()
                                && !servicios.isEmpty()
                                && (cnt % 10) < 7;

                            if (crearSesion) {
                                String pacRut = pacientes.get(cnt % pacientes.size());
                                int srvIdx = Math.min(
                                    srvIdxPorPac.getOrDefault(pacRut, 0), servicios.size() - 1);
                                EspecialistaServicio esv = servicios.get(srvIdx);
                                String cob = coberturaPorPac.getOrDefault(pacRut, "PARTICULAR");
                                String mod = modalidadPorPac.getOrDefault(pacRut, "PRESENCIAL");
                                String modBloque = "HIBRIDO".equals(mod)
                                    ? (cnt % 2 == 0 ? "PRESENCIAL" : "ONLINE") : mod;

                                EstadoSesion estadoSes = ((cnt % 10) == 0)
                                    ? EstadoSesion.CANCELADA : EstadoSesion.COMPLETADA;
                                EstadoBloque estadoBlo = (estadoSes == EstadoSesion.COMPLETADA)
                                    ? EstadoBloque.OCUPADO
                                    : (fecha.isBefore(LocalDate.now()) ? EstadoBloque.NO_AGENDADO : EstadoBloque.LIBRE);

                                BloqueHorario b = bloqueClinico(esp, fecha, horaInicio, estadoBlo, modBloque, esv);
                                BloqueHorario savedB = bloqueHorarioRepository.save(b);

                                Usuario paciente = pacientesMap.get(pacRut);
                                if (paciente != null) {
                                    Integer precio = getPrecio(esp, cob, esv);
                                    batchSesiones.add(Sesion.builder()
                                        .paciente(paciente)
                                        .especialista(esp)
                                        .bloqueHorario(savedB)
                                        .especialistaServicio(esv)
                                        .estado(estadoSes)
                                        .precioFinal(BigDecimal.valueOf(precio != null ? precio : 65000))
                                        .tipoCobertura(cob)
                                        .fechaCreacion(fecha.atTime(horaInicio))
                                        .build());
                                }
                            } else {
                                EstadoBloque estadoLibre = fecha.isBefore(LocalDate.now())
                                    ? EstadoBloque.NO_AGENDADO : EstadoBloque.LIBRE;
                                batchBloques.add(bloqueLibre(esp, fecha, horaInicio, estadoLibre));
                            }
                            cnt++;
                        }
                        blockCounters.put(espRut, cnt);
                    }
                }
            }

            if (batchBloques.size() >= 300) {
                bloqueHorarioRepository.saveAll(batchBloques);
                batchBloques.clear();
            }
            if (batchSesiones.size() >= 200) {
                sesionRepository.saveAll(batchSesiones);
                batchSesiones.clear();
            }

            fecha = fecha.plusDays(1);
        }

        if (!batchBloques.isEmpty())  bloqueHorarioRepository.saveAll(batchBloques);
        if (!batchSesiones.isEmpty()) sesionRepository.saveAll(batchSesiones);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Helpers de construcción de bloques
    // ─────────────────────────────────────────────────────────────────────────

    private boolean isEnVacacion(String espRut, LocalDate fecha) {
        MonthDay vacStart = VACACIONES.get(espRut);
        if (vacStart == null) return false;
        LocalDate ini = vacStart.atYear(fecha.getYear());
        return !fecha.isBefore(ini) && fecha.isBefore(ini.plusDays(14));
    }

    private BloqueHorario bloqueSimple(Especialista esp, LocalDate fecha, LocalTime inicio,
                                       EstadoBloque estado) {
        return BloqueHorario.builder()
            .especialista(esp).fecha(fecha)
            .horaInicio(inicio).horaFin(inicio.plusHours(1))
            .estado(estado).modalidad("PRESENCIAL").tipoAtencion("INDIVIDUAL")
            .aceptaFonasa(false).aceptaIsapre(false).aceptaParticular(false)
            .build();
    }

    private BloqueHorario bloqueLibre(Especialista esp, LocalDate fecha, LocalTime inicio, EstadoBloque estado) {
        return BloqueHorario.builder()
            .especialista(esp).fecha(fecha)
            .horaInicio(inicio).horaFin(inicio.plusHours(1))
            .estado(estado).modalidad("PRESENCIAL").tipoAtencion("INDIVIDUAL")
            .aceptaFonasa(esp.getValorTerapiaIndividualFonasa() != null)
            .precioFonasa(esp.getValorTerapiaIndividualFonasa())
            .aceptaIsapre(esp.getValorTerapiaIndividualIsapre() != null)
            .precioIsapre(esp.getValorTerapiaIndividualIsapre())
            .aceptaParticular(true)
            .precioParticular(esp.getValorTerapiaIndividualParticular())
            .build();
    }

    private BloqueHorario bloqueClinico(Especialista esp, LocalDate fecha, LocalTime inicio,
                                        EstadoBloque estado, String modalidad,
                                        EspecialistaServicio esv) {
        return BloqueHorario.builder()
            .especialista(esp).fecha(fecha)
            .horaInicio(inicio).horaFin(inicio.plusHours(1))
            .estado(estado).modalidad(modalidad)
            .tipoAtencion(getTipoAtencion(esv))
            .aceptaFonasa(esp.getValorTerapiaIndividualFonasa() != null)
            .precioFonasa(esp.getValorTerapiaIndividualFonasa())
            .aceptaIsapre(esp.getValorTerapiaIndividualIsapre() != null)
            .precioIsapre(esp.getValorTerapiaIndividualIsapre())
            .aceptaParticular(true)
            .precioParticular(esp.getValorTerapiaIndividualParticular())
            .build();
    }

    private String getTipoAtencion(EspecialistaServicio esv) {
        if (esv == null || esv.getServicio() == null) return "INDIVIDUAL";
        String n = esv.getServicio().getNombre();
        if (n.contains("Pareja"))   return "PAREJA";
        if (n.contains("Familiar")) return "FAMILIAR";
        if (n.contains("Infantil")) return "INFANTIL";
        return "INDIVIDUAL";
    }

    private Integer getPrecio(Especialista esp, String cobertura, EspecialistaServicio esv) {
        boolean esFamiliar = esv != null && esv.getServicio() != null &&
            (esv.getServicio().getNombre().contains("Pareja")
             || esv.getServicio().getNombre().contains("Familiar")
             || esv.getServicio().getNombre().contains("Adopción"));
        return switch (cobertura) {
            case "FONASA"  -> esFamiliar ? esp.getValorTerapiaFamiliarFonasa()    : esp.getValorTerapiaIndividualFonasa();
            case "ISAPRE"  -> esFamiliar ? esp.getValorTerapiaFamiliarIsapre()    : esp.getValorTerapiaIndividualIsapre();
            default        -> esFamiliar ? esp.getValorTerapiaFamiliarParticular() : esp.getValorTerapiaIndividualParticular();
        };
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Horarios por especialista (bloques de inicio de sesión clínica)
    // ─────────────────────────────────────────────────────────────────────────

    private Map<String, List<LocalTime>> buildSchedules() {
        Map<String, List<LocalTime>> m = new LinkedHashMap<>();
        // 10h/semana
        m.put("12669519-5", List.of(lt(9,0), lt(10,0)));
        // 20h/semana
        m.put("20111157-9", List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0)));
        m.put("16037263-K", List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0)));
        // 30h/semana (>5 bloques → regla almuerzo)
        m.put("15415509-0", List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0), lt(14,0), lt(15,0)));
        m.put("20722968-7", List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0), lt(14,0), lt(15,0)));
        // 40h/semana
        m.put("19832515-5", List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0), lt(14,0), lt(15,0), lt(16,0), lt(17,0)));
        m.put("20361946-4", List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0), lt(14,0), lt(15,0), lt(16,0), lt(17,0)));
        // 44h/semana (Lun-Vie 8h + Sáb 4h via subList en el loop)
        m.put("9046104-4",  List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0), lt(14,0), lt(15,0), lt(16,0), lt(17,0)));
        m.put("13555737-4", List.of(lt(9,0), lt(10,0), lt(11,0), lt(12,0), lt(14,0), lt(15,0), lt(16,0), lt(17,0)));
        return m;
    }

    private static LocalTime lt(int h, int m) { return LocalTime.of(h, m); }

    // ─────────────────────────────────────────────────────────────────────────
    // Asignaciones paciente → especialista
    // Los pacientes son creados por DataInitializer @Order(1)
    // servicioIdx: 0 = primer servicio del especialista, 1 = segundo servicio
    // ─────────────────────────────────────────────────────────────────────────

    private List<PatientAssignment> buildPatientAssignments() {
        return List.of(
            // Andrea Martínez (15415509-0) — Terapia Individual(0), Terapia de Pareja(1)
            new PatientAssignment("22100001-3", "15415509-0", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22100002-1", "15415509-0", "ISAPRE",     "ONLINE",     0),
            new PatientAssignment("22100003-K", "15415509-0", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22100004-8", "15415509-0", "PARTICULAR", "HIBRIDO",    1),
            new PatientAssignment("22100005-6", "15415509-0", "ISAPRE",     "ONLINE",     1),
            new PatientAssignment("22100006-4", "15415509-0", "FONASA",     "PRESENCIAL", 0),

            // Carlos Fuentes (9046104-4) — Terapia Individual(0), Terapia Familiar(1)
            new PatientAssignment("22200001-2", "9046104-4",  "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22200002-0", "9046104-4",  "ISAPRE",     "PRESENCIAL", 1),
            new PatientAssignment("22200003-9", "9046104-4",  "FONASA",     "ONLINE",     0),
            new PatientAssignment("22200004-7", "9046104-4",  "PARTICULAR", "PRESENCIAL", 1),
            new PatientAssignment("22200005-5", "9046104-4",  "FONASA",     "HIBRIDO",    0),
            new PatientAssignment("22200006-3", "9046104-4",  "ISAPRE",     "ONLINE",     1),

            // Valentina Soto (19832515-5) — Evaluación Psiquiátrica(0), Terapia Individual(1)
            new PatientAssignment("22300001-0", "19832515-5", "ISAPRE",     "ONLINE",     0),
            new PatientAssignment("22300002-9", "19832515-5", "ISAPRE",     "PRESENCIAL", 0),
            new PatientAssignment("22300003-7", "19832515-5", "FONASA",     "PRESENCIAL", 1),
            new PatientAssignment("22300004-5", "19832515-5", "PARTICULAR", "ONLINE",     1),
            new PatientAssignment("22300005-3", "19832515-5", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22300006-1", "19832515-5", "ISAPRE",     "HIBRIDO",    1),

            // Daniela Morales (20111157-9) — Terapia Infantil(0), Terapia Familiar(1)
            new PatientAssignment("22400001-8", "20111157-9", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22400002-6", "20111157-9", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22400003-4", "20111157-9", "ISAPRE",     "PRESENCIAL", 1),
            new PatientAssignment("22400004-2", "20111157-9", "PARTICULAR", "ONLINE",     1),
            new PatientAssignment("22400005-0", "20111157-9", "FONASA",     "PRESENCIAL", 0),

            // Roberto González (16037263-K) — Evaluación Psiquiátrica(0)
            new PatientAssignment("22500001-5", "16037263-K", "ISAPRE",     "PRESENCIAL", 0),
            new PatientAssignment("22500002-3", "16037263-K", "FONASA",     "ONLINE",     0),
            new PatientAssignment("22500003-1", "16037263-K", "ISAPRE",     "PRESENCIAL", 0),
            new PatientAssignment("22500004-K", "16037263-K", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22500005-8", "16037263-K", "PARTICULAR", "HIBRIDO",    0),

            // Sofía Navarro (20722968-7) — Terapia Ocupacional(0), Transiciones de Vida(1)
            new PatientAssignment("22600001-3", "20722968-7", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22600002-1", "20722968-7", "PARTICULAR", "ONLINE",     1),
            new PatientAssignment("22600003-K", "20722968-7", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22600004-8", "20722968-7", "ISAPRE",     "PRESENCIAL", 1),
            new PatientAssignment("22600005-6", "20722968-7", "FONASA",     "HIBRIDO",    0),
            new PatientAssignment("22600006-4", "20722968-7", "PARTICULAR", "ONLINE",     1),

            // Camila Torres (20361946-4) — Terapia Cognitivo-Conductual(0), Terapia Individual(1)
            new PatientAssignment("22700001-1", "20361946-4", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22700002-K", "20361946-4", "ISAPRE",     "ONLINE",     0),
            new PatientAssignment("22700003-8", "20361946-4", "FONASA",     "PRESENCIAL", 1),
            new PatientAssignment("22700004-6", "20361946-4", "ISAPRE",     "PRESENCIAL", 1),
            new PatientAssignment("22700005-4", "20361946-4", "PARTICULAR", "HIBRIDO",    0),
            new PatientAssignment("22700006-2", "20361946-4", "FONASA",     "ONLINE",     1),

            // Felipe Ramírez (13555737-4) — Terapia de Pareja(0), Orientación para Adopción(1)
            new PatientAssignment("22800001-9", "13555737-4", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22800002-7", "13555737-4", "ISAPRE",     "ONLINE",     0),
            new PatientAssignment("22800003-5", "13555737-4", "FONASA",     "PRESENCIAL", 1),
            new PatientAssignment("22800004-3", "13555737-4", "PARTICULAR", "PRESENCIAL", 1),
            new PatientAssignment("22800005-1", "13555737-4", "ISAPRE",     "PRESENCIAL", 0),
            new PatientAssignment("22800006-K", "13555737-4", "FONASA",     "HIBRIDO",    1),

            // Isabel Contreras (12669519-5) — Terapia Ocupacional(0), Terapia Infantil(1)
            new PatientAssignment("22900001-6", "12669519-5", "FONASA",     "PRESENCIAL", 0),
            new PatientAssignment("22900002-4", "12669519-5", "ISAPRE",     "PRESENCIAL", 1),
            new PatientAssignment("22900003-2", "12669519-5", "FONASA",     "ONLINE",     0),
            new PatientAssignment("22900004-0", "12669519-5", "PARTICULAR", "PRESENCIAL", 1)
        );
    }
}
