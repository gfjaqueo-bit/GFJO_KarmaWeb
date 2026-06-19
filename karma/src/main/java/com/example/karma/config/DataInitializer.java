package com.example.karma.config;

import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.models.entities.EspecialistaServicio;
import com.example.karma.especialista.models.entities.Moneda;
import com.example.karma.especialista.models.entities.Plataforma;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.especialista.repositories.EspecialistaServicioRepository;
import com.example.karma.especialista.repositories.MonedaRepository;
import com.example.karma.especialista.repositories.PlataformaRepository;
import com.example.karma.servicio.models.entities.Servicio;
import com.example.karma.servicio.repositories.ServicioRepository;
import com.example.karma.ubicacion.models.entities.*;
import com.example.karma.ubicacion.repositories.*;
import com.example.karma.usuario.models.entities.ContactoEmergencia;
import com.example.karma.usuario.models.entities.EstadoCivil;
import com.example.karma.usuario.models.entities.Genero;
import com.example.karma.usuario.models.entities.Rol;
import com.example.karma.usuario.models.entities.SexoBiologico;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.models.entities.UsuarioTelefono;
import com.example.karma.usuario.repositories.ContactoEmergenciaRepository;
import com.example.karma.usuario.repositories.EstadoCivilRepository;
import com.example.karma.usuario.repositories.GeneroRepository;
import com.example.karma.usuario.repositories.RolRepository;
import com.example.karma.usuario.repositories.SexoBiologicoRepository;
import com.example.karma.usuario.repositories.UsuarioRepository;
import com.example.karma.usuario.repositories.UsuarioTelefonoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Component
@Order(1)
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private record TarifaSeed(Integer indFonasa, Integer indIsapre, Integer indParticular, Integer famFonasa, Integer famIsapre, Integer famParticular) {}

    private static final Integer DEFECTO_IND_PARTICULAR = 65000;
    private static final Integer DEFECTO_FAM_PARTICULAR = 90000;

    private final RolRepository rolRepository;
    private final EstadoCivilRepository estadoCivilRepository;
    private final SexoBiologicoRepository sexoBiologicoRepository;
    private final GeneroRepository generoRepository;
    private final MonedaRepository monedaRepository;
    private final PlataformaRepository plataformaRepository;
    private final ServicioRepository servicioRepository;
    private final PaisRepository paisRepository;
    private final RegionRepository regionRepository;
    private final CiudadRepository ciudadRepository;
    private final ComunaRepository comunaRepository;
    private final PasswordEncoder passwordEncoder;
    private final UsuarioRepository usuarioRepository;
    private final EspecialistaRepository especialistaRepository;
    private final EspecialistaServicioRepository especialistaServicioRepository;
    private final ContactoEmergenciaRepository contactoEmergenciaRepository;
    private final UsuarioTelefonoRepository usuarioTelefonoRepository;

    @Override
    @Transactional
    public void run(String... args) {
        seedRoles();
        seedEstadosCiviles();
        seedSexoBiologicos();
        seedGeneros();
        seedMonedas();
        seedPlataformas();
        seedServicios();
        seedUbicaciones();
        seedAdmin();
        seedServiciosAdicionales();
        seedEspecialistas();
        seedPacientes();
        log.info("DataInitializer completado - datos lookup listos.");
    }

    // -------------------------------------------------
    // Roles
    // -------------------------------------------------

    private void seedRoles() {
        if (rolRepository.count() > 0) { log.info("Roles: ya existen, omitiendo."); return; }
        List.of(
            Rol.builder().nombre("PACIENTE").descripcion("Usuario paciente de la plataforma").build(),
            Rol.builder().nombre("ESPECIALISTA").descripcion("Profesional de salud mental").build(),
            Rol.builder().nombre("ADMIN").descripcion("Administrador del sistema").build()
        ).forEach(rolRepository::save);
        log.info("Roles insertados.");
    }

    // -------------------------------------------------
    // Estados civiles
    // -------------------------------------------------

    private void seedEstadosCiviles() {
        if (estadoCivilRepository.count() > 0) { log.info("Estados civiles: ya existen, omitiendo."); return; }
        List.of("Soltero(a)", "Casado(a)", "Divorciado(a)",
                "Viudo(a)", "Conviviente", "Separado(a)", "Prefiero no responder")
            .forEach(n -> estadoCivilRepository.save(EstadoCivil.builder().nombre(n).build()));
        log.info("Estados civiles insertados.");
    }

    // -------------------------------------------------
    // Sexo biológico
    // -------------------------------------------------

    private void seedSexoBiologicos() {
        if (sexoBiologicoRepository.count() > 0) { log.info("Sexo biológico: ya existe, omitiendo."); return; }
        List.of("Masculino", "Femenino", "Intersexual", "Prefiero no responder")
            .forEach(n -> sexoBiologicoRepository.save(SexoBiologico.builder().nombre(n).build()));
        log.info("Sexo biológico insertado.");
    }

    // -------------------------------------------------
    // Género
    // -------------------------------------------------

    private void seedGeneros() {
        if (generoRepository.count() > 0) { log.info("Géneros: ya existen, omitiendo."); return; }
        List.of(
            "Hombre", "Mujer", "Hombre transgénero", "Mujer transgénero",
            "No binario", "Género fluido", "Agénero", "Queer",
            "Bisexual", "Pansexual", "Prefiero no responder"
        ).forEach(n -> generoRepository.save(Genero.builder().nombre(n).build()));
        log.info("Géneros insertados.");
    }

    // -------------------------------------------------
    // Monedas
    // -------------------------------------------------

    private void seedMonedas() {
        if (monedaRepository.count() > 0) { log.info("Monedas: ya existen, omitiendo."); return; }
        List.of(
            Moneda.builder().codigo("CLP").nombre("Peso Chileno").simbolo("$").build(),
            Moneda.builder().codigo("USD").nombre("Dolar Estadounidense").simbolo("US$").build(),
            Moneda.builder().codigo("EUR").nombre("Euro").simbolo("E").build()
        ).forEach(monedaRepository::save);
        log.info("Monedas insertadas.");
    }

    // -------------------------------------------------
    // Plataformas de redes sociales
    // -------------------------------------------------

    private void seedPlataformas() {
        if (plataformaRepository.count() > 0) { log.info("Plataformas: ya existen, omitiendo."); return; }
        List.of(
            Plataforma.builder().nombre("LinkeInd").urlBase("https://linkedin.com/in/").icono("linkedin").build(),
            Plataforma.builder().nombre("Instragam").urlBase("https://instagram.com/").icono("instagram").build(),
            Plataforma.builder().nombre("Facebook").urlBase("https://facebook.com/").icono("facebook").build(),
            Plataforma.builder().nombre("X (Ex-Twitter)").urlBase("https://x.com/").icono("twitter").build(),
            Plataforma.builder().nombre("Youtube").urlBase("https://youtube.com/@").icono("youtube").build(),
            Plataforma.builder().nombre("Tiktok").urlBase("https://tiktok.com/@").icono("tiktok").build(),
            Plataforma.builder().nombre("Website").urlBase("https://").icono("globe").build()
        ).forEach(plataformaRepository::save);
        log.info("Plataformas insertadas.");
    }

    // -------------------------------------------------
    // Servicios terapeuticos base
    // -------------------------------------------------

    private void seedServicios() {
        if (servicioRepository.count() > 0) { log.info("Servicios: ya existen, omitiendo."); return; }
        List.of(
            Servicio.builder().nombre("Terapia Individual").descripcion("Sesiones personalizadas enfocadas en el bienestar emocional y el autoconocimiento del paciente.").activo(true).build(),
            Servicio.builder().nombre("Terapia de Pareja").descripcion("Acompañamiento profesional para fortalecer la comunicación y el vínculo en la relación.").activo(true).build(),
            Servicio.builder().nombre("Terapia Familiar").descripcion("Intervención sistémica para mejorar las dinámicas y la convivencia familiar.").activo(true).build(),
            Servicio.builder().nombre("Terapia Infantil").descripcion("Apoyo psicológico especializado para niños y adolescentes en su desarrollo emocional.").activo(true).build(),
            Servicio.builder().nombre("Orientación para Adopción").descripcion("Guía y apoyo psicológico a familias en proceso de adopción.").activo(true).build(),
            Servicio.builder().nombre("Transiciones de Vida").descripcion("Acompañamiento en etapas de cambio significativo como duelo, jubilación o cambio laboral.").activo(true).build()
        ).forEach(servicioRepository::save);
        log.info("Servicios insertados.");
    }

    // -------------------------------------------------
    // Servicios adicionales (idempotente por nombre)
    // -------------------------------------------------

    private void seedServiciosAdicionales() {
        Set<String> existentes = servicioRepository.findAll().stream()
                .map(Servicio::getNombre)
                .collect(Collectors.toSet());

        List.of(
            Servicio.builder()
                .nombre("Evaluación Psiquiátrica")
                .descripcion("Evaluación diagnóstica integral realizada por médico psiquiatra para identificar trastornos del estado de ánimo, conducta y otras condiciones de salud mental.")
                .activo(true).build(),
            Servicio.builder()
                .nombre("Terapia Cognitivo-Conductual")
                .descripcion("Intervención terapéutica estructurada y basada en evidencia para el tratamiento de ansiedad, depresión y otros trastornos mediante técnicas cognitivas y conductuales.")
                .activo(true).build(),
            Servicio.builder()
                .nombre("Terapia Ocupacional")
                .descripcion("Apoyo especializado para mejorar la autonomía y las habilidades funcionales en actividades cotidianas, laborales y sociales.")
                .activo(true).build()
        ).stream()
            .filter(s -> !existentes.contains(s.getNombre()))
            .forEach(servicioRepository::save);

        log.info("Servicios adicionales verificados.");
    }

    // -------------------------------------------------
    // Admin Karmaadmin
    // -------------------------------------------------

    private void seedAdmin() {
        Usuario admin;
        if (!usuarioRepository.existsByEmail("karmaadmin@karma.cl")) {
            Rol rolAdmin = rolRepository.findByNombre("ADMIN")
                    .orElseThrow(() -> new IllegalStateException("Rol ADMIN no encontrado"));
            admin = usuarioRepository.save(Usuario.builder()
                    .rut("19089265-4")
                    .priNombreUsuario("Karma")
                    .priApellidoUsuario("Admin")
                    .email("karmaadmin@karma.cl")
                    .password(passwordEncoder.encode("Karma1234"))
                    .fechaNacimiento(LocalDate.of(1990, 1, 1))
                    .rol(rolAdmin)
                    .activo(true)
                    .build());
            log.info("Admin Karmaadmin creado (email: karmaadmin@karma.cl).");
        } else {
            admin = usuarioRepository.findByEmail("karmaadmin@karma.cl").orElse(null);
        }
        if (admin != null) {
            agregarContactoYTelefono(admin,
                "Roberto", "Muñoz", "+56991234567", "Familiar", null,
                "+56962154378");
        }
    }

    // -------------------------------------------------
    // Especialistas semilla
    // -------------------------------------------------

    private void seedEspecialistas() {
        Rol rolEsp = rolRepository.findByNombre("ESPECIALISTA")
                .orElseThrow(() -> new IllegalStateException("Rol ESPECIALISTA no encontrado"));

        Map<String, Servicio> servicios = servicioRepository.findAll().stream()
                .collect(Collectors.toMap(Servicio::getNombre, s -> s));

        // 1 - Psicóloga Clínica
        Usuario andrea = crearEspecialista(
            "15415509-0", "Andrea", "Isabel", "Martínez", "Rojas",
            "andrea.martinez@karma.cl", LocalDate.of(1988, 3, 15), rolEsp,
            "Psicóloga Clínica, Mg. Psicología Clínica UCH",
            "Especialista en terapia individual y de pareja con enfoque humanista existencial y 8 años de experiencia clínica.",
            "Andrea Martínez es psicóloga clínica con Magíster en Psicología Clínica por la Universidad de Chile. Con más de 8 años de experiencia, trabaja desde un enfoque humanista existencial que pone al ser humano en el centro del proceso terapéutico. Atiende adultos que enfrentan crisis vitales, problemas de autoestima, duelos y dificultades en las relaciones interpersonales. Su estilo es cálido, empático y orientado al crecimiento personal.",
            8,
            List.of("Terapia Individual", "Terapia de Pareja"),
            servicios, new TarifaSeed(55000, 70000, DEFECTO_IND_PARTICULAR, 65000, 82000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(andrea,
            "Carmen", "Rojas", "+56981765432", "Madre", null,
            "+56958762341");

        // 2 - Psicólogo Clínico / Sistémico
        Usuario carlos = crearEspecialista(
            "9046104-4", "Carlos", "Eduardo", "Fuentes", "Pérez",
            "carlos.fuentes@karma.cl", LocalDate.of(1982, 7, 22), rolEsp,
            "Psicólogo Clínico, Dr. en Psicología PUC",
            "Especialista en terapia sistémica familiar con enfoque intergeneracional y 12 años de trayectoria profesional.",
            "Carlos Fuentes es Doctor en Psicología por la Pontificia Universidad Católica de Chile y especialista en terapia sistémica. A lo largo de 12 años de carrera ha trabajado con familias en conflicto, parejas en crisis y personas que buscan comprender sus patrones relacionales. Su enfoque intergeneracional explora cómo las dinámicas familiares del pasado influyen en el presente, facilitando cambios profundos y duraderos.",
            12,
            List.of("Terapia Individual", "Terapia Familiar"),
            servicios, new TarifaSeed(50000, 65000, DEFECTO_IND_PARTICULAR, 60000, 75000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(carlos,
            "María José", "Fuentes", "+56963547218", "Cónyuge", null,
            "+56971834562");

        // 3 - Psiquiatra
        Usuario valentina = crearEspecialista(
            "19832515-5", "Valentina", null, "Soto", "Herrera",
            "valentina.soto@karma.cl", LocalDate.of(1985, 11, 8), rolEsp,
            "Médico Psiquiatra, Mg. Psiquiatría UDP",
            "Psiquiatra especializada en evaluación diagnóstica integral y tratamiento de trastornos del ánimo con 10 años de experiencia.",
            "Valentina Soto es médico psiquiatra con Magíster en Psiquiatría por la Universidad Diego Portales. Con 10 años de experiencia en salud mental, realiza evaluaciones diagnósticas completas y brinda acompañamiento terapéutico a personas que enfrentan depresión, ansiedad, trastorno bipolar y otras condiciones psiquiátricas. Combina el manejo farmacológico con una perspectiva humanizada del cuidado.",
            10,
            List.of("Evaluación Psiquiátrica", "Terapia Individual"),
            servicios, new TarifaSeed(60000, 78000, DEFECTO_IND_PARTICULAR, 72000, 92000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(valentina,
            "Ricardo", "Soto", "+56974815326", "Padre", null,
            "+56984523671");

        // 4 - Psicóloga Infanto-Juvenil
        Usuario daniela = crearEspecialista(
            "20111157-9", "Daniela", "Paz", "Morales", "Castro",
            "daniela.morales@karma.cl", LocalDate.of(1991, 5, 30), rolEsp,
            "Psicóloga Infanto-Juvenil, Especialista en Neuropsicología del Desarrollo",
            "Especialista en apoyo psicológico para niños, niñas y adolescentes con foco en el desarrollo emocional y conductual.",
            "Daniela Morales es psicóloga con especialización en psicología infanto-juvenil y neuropsicología. Trabaja con niños desde los 3 años y adolescentes hasta los 18, abordando dificultades de aprendizaje, conducta, ansiedad escolar, trastornos del desarrollo y problemas familiares. Su metodología incluye técnicas lúdicas, narrativas y cognitivo-conductuales adaptadas a cada etapa del desarrollo, con activa participación de la familia en el proceso.",
            6,
            List.of("Terapia Infantil", "Terapia Familiar"),
            servicios, new TarifaSeed(38000, 50000, DEFECTO_IND_PARTICULAR, 48000, 62000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(daniela,
            "Paula", "Morales", "+56958261437", "Hermana", null,
            "+56997613428");

        // 5 - Psiquiatra senior
        Usuario roberto = crearEspecialista(
            "16037263-K", "Roberto", "Andrés", "González", "Foz",
            "roberto.gonzalez@karma.cl", LocalDate.of(1978, 9, 14), rolEsp,
            "Médico Psiquiatra, Ex Jefe Unidad de Psiquiatría HCUCH",
            "Psiquiatra con 15 años de trayectoria en evaluación diagnóstica y tratamiento de trastornos mentales complejos.",
            "Roberto González es médico psiquiatra con amplia trayectoria en el sistema público y privado de salud mental en Chile. Ex jefe de la Unidad de Psiquiatría del Hospital Clínico de la Universidad de Chile, cuenta con 15 años de experiencia en diagnóstico y tratamiento de trastornos psicóticos, bipolares, depresivos y de ansiedad. Reconocido por su rigor diagnóstico y su enfoque integral que combina lo biológico, psicológico y social.",
            15,
            List.of("Evaluación Psiquiátrica"),
            servicios, new TarifaSeed(72000, 92000, DEFECTO_IND_PARTICULAR, 82000, 104000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(roberto,
            "Laura", "González", "+56987453261", "Cónyuge", null,
            "+56963425178");

        // 6 - Terapeuta Ocupacional
        Usuario sofia = crearEspecialista(
            "20722968-7", "Sofía", "Ignacia", "Navarro", "Larrain",
            "sofia.navarro@karma.cl", LocalDate.of(1990, 2, 18), rolEsp,
            "Terapeuta Ocupacional, Mg. Rehabilitación Integral UNAB",
            "Especialista en terapia ocupacional orientada al bienestar funcional y la reinserción en actividades cotidianas y laborales.",
            "Sofía Navarro es terapeuta ocupacional con Magíster en Rehabilitación Integral por la Universidad Andrés Bello. Con 7 años de experiencia, trabaja con personas adultas que enfrentan limitaciones funcionales derivadas de condiciones de salud mental, lesiones o procesos de cambio vital. Su enfoque está centrado en recuperar la autonomía, mejorar las habilidades sociales y laborales, y acompañar las transiciones de vida con herramientas concretas adaptadas a cada persona.",
            7,
            List.of("Terapia Ocupacional", "Transiciones de Vida"),
            servicios, new TarifaSeed(42000, 55000, DEFECTO_IND_PARTICULAR, 52000, 66000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(sofia,
            "Ignacio", "Navarro", "+56951627384", "Hermano", null,
            "+56972561843");

        // 7 - Psicóloga Cognitivo-Conductual
        Usuario camila = crearEspecialista(
            "20361946-4", "Camila", "Fernanda", "Torres", "Araya",
            "camila.torres@karma.cl", LocalDate.of(1993, 8, 5), rolEsp,
            "Psicóloga Clínica, Especialista en Terapia Cognitivo-Conductual",
            "Psicóloga especializada en TCC para el tratamiento de ansiedad, fobia social y trastornos depresivos en adultos.",
            "Camila Torres es psicóloga clínica con especialización en Terapia Cognitivo-Conductual. En sus 5 años de ejercicio profesional se ha especializado en el tratamiento de trastornos de ansiedad, fobia social, ataques de pánico y episodios depresivos en adultos jóvenes. Utiliza protocolos basados en evidencia científica y orienta su práctica hacia resultados concretos y medibles, con sesiones estructuradas y ejercicios prácticos entre citas.",
            5,
            List.of("Terapia Cognitivo-Conductual", "Terapia Individual"),
            servicios, new TarifaSeed(40000, 52000, DEFECTO_IND_PARTICULAR, 50000, 65000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(camila,
            "Eduardo", "Torres", "+56964738215", "Padre", null,
            "+56981347265");

        // 8 - Psicólogo de Pareja y Adopción
        Usuario felipe = crearEspecialista(
            "13555737-4", "Felipe", "Sebastián", "Ramírez", "Aguilera",
            "felipe.ramirez@karma.cl", LocalDate.of(1986, 4, 27), rolEsp,
            "Psicólogo Clínico, Especialista en Psicología de Pareja y Familia",
            "Experto en dinámicas relacionales de pareja, procesos de adopción y construcción de proyectos familiares.",
            "Felipe Ramírez es psicólogo clínico con especialización en psicología de pareja y familia. Con 9 años de experiencia, ha acompañado a cientos de parejas en crisis de comunicación, procesos de separación, infidelidad y reconstrucción del vínculo. Es además especialista con experiencia en orientación psicológica para procesos de adopción nacional e internacional, apoyando a familias durante todas las etapas del proceso.",
            9,
            List.of("Terapia de Pareja", "Orientación para Adopción"),
            servicios, new TarifaSeed(48000, 63000, DEFECTO_IND_PARTICULAR, 58000, 75000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(felipe,
            "Diego", "Ramírez", "+56978321654", "Hermano", null,
            "+56994732816");

        // 9 - Terapeuta Ocupacional Pediátrica
        Usuario isabel = crearEspecialista(
            "12669519-5", "Isabel", "Alejandra", "Contreras", "Contreras",
            "isabel.contreras@karma.cl", LocalDate.of(1994, 12, 11), rolEsp,
            "Terapeuta Ocupacional, Especialista en Estimulación Temprana",
            "Especialista en estimulación temprana, desarrollo infantil y terapia ocupacional pediátrica para niños de 0 a 10 años.",
            "Isabel Contreras es terapeuta ocupacional con especialización en estimulación temprana y desarrollo infantil. Con 4 años de experiencia, trabaja con niños y niñas desde los primeros meses de vida hasta los 10 años, abordando retrasos del desarrollo, trastorno del espectro autista, dificultades de integración sensorial y problemas de coordinación motora. Trabaja en estrecha colaboración con familias y establecimientos educacionales para generar entornos de aprendizaje inclusivos.",
            4,
            List.of("Terapia Ocupacional", "Terapia Infantil"),
            servicios, new TarifaSeed(null, 55000, DEFECTO_IND_PARTICULAR, null, 68000, DEFECTO_FAM_PARTICULAR)
        );
        agregarContactoYTelefono(isabel,
            "Rosa", "Contreras", "+56952847163", "Madre", null,
            "+56965238147");

        log.info("9 especialistas semilla verificados.");
    }

    private Usuario crearEspecialista(
            String rut, String priNombre, String segNombre,
            String priApellido, String segApellido,
            String email, LocalDate fechaNac, Rol rol,
            String titulo, String descCorta, String descLarga, int aniosExp,
            List<String> nombresServicios,
            Map<String, Servicio> serviciosMap,
            TarifaSeed tarifa) {

        if (usuarioRepository.existsByRut(rut)) {
            especialistaRepository.findByUsuarioRut(rut).ifPresent(esp -> {
                boolean changed = false;
                if (esp.getValorTerapiaIndividualFonasa() == null
                        && esp.getValorTerapiaIndividualIsapre() == null
                        && esp.getValorTerapiaFamiliarFonasa() == null
                        && esp.getValorTerapiaFamiliarIsapre() == null) {
                    esp.setValorTerapiaIndividualFonasa(tarifa.indFonasa());
                    esp.setValorTerapiaIndividualIsapre(tarifa.indIsapre());
                    esp.setValorTerapiaFamiliarFonasa(tarifa.famFonasa());
                    esp.setValorTerapiaFamiliarIsapre(tarifa.famIsapre());
                    changed = true;
                }
                if (esp.getValorTerapiaIndividualParticular() == null) {
                    esp.setValorTerapiaIndividualParticular(tarifa.indParticular());
                    changed = true;
                }
                if (esp.getValorTerapiaFamiliarParticular() == null) {
                    esp.setValorTerapiaFamiliarParticular(tarifa.famParticular());
                    changed = true;
                }
                if (changed) especialistaRepository.save(esp);
            });
            return usuarioRepository.findById(rut).orElse(null);
        }

        Usuario usuario = usuarioRepository.save(Usuario.builder()
                .rut(rut)
                .priNombreUsuario(priNombre)
                .segNombreUsuario(segNombre)
                .priApellidoUsuario(priApellido)
                .segApellidoUsuario(segApellido)
                .email(email)
                .password(passwordEncoder.encode(priNombre + "1234"))
                .fechaNacimiento(fechaNac)
                .rol(rol)
                .activo(true)
                .build());

        Especialista especialista = especialistaRepository.save(Especialista.builder()
                .usuario(usuario)
                .titulo(titulo)
                .descripcionCorta(descCorta)
                .descripcionLarga(descLarga)
                .aniosExperiencia(aniosExp)
                .activo(true)
                .valorTerapiaIndividualFonasa(tarifa.indFonasa())
                .valorTerapiaIndividualIsapre(tarifa.indIsapre())
                .valorTerapiaIndividualParticular(tarifa.indParticular())
                .valorTerapiaFamiliarFonasa(tarifa.famFonasa())
                .valorTerapiaFamiliarIsapre(tarifa.famIsapre())
                .valorTerapiaFamiliarParticular(tarifa.famParticular())
                .build());

        for (String nombre : nombresServicios) {
            Servicio servicio = serviciosMap.get(nombre);
            if (servicio == null) continue;
            especialistaServicioRepository.save(EspecialistaServicio.builder()
                    .especialista(especialista)
                    .servicio(servicio)
                    .build());
        }

        return usuario;
    }

    // -------------------------------------------------
    // Pacientes semilla
    // -------------------------------------------------

    private void seedPacientes() {
        Rol rolPaciente = rolRepository.findByNombre("PACIENTE")
                .orElseThrow(() -> new IllegalStateException("Rol PACIENTE no encontrado"));

        EstadoCivil soltero     = ec("Soltero(a)");
        EstadoCivil casado      = ec("Casado(a)");
        EstadoCivil divorciado  = ec("Divorciado(a)");
        EstadoCivil viudo       = ec("Viudo(a)");
        EstadoCivil conviviente = ec("Conviviente");
        EstadoCivil separado    = ec("Separado(a)");

        SexoBiologico masculino = sb("Masculino");
        SexoBiologico femenino  = sb("Femenino");

        Genero hombre = gen("Hombre");
        Genero mujer  = gen("Mujer");

        agregarContactoYTelefono(
            crearPaciente("8469676-5","Jorge","Enrique","Coopman","Jorge","jorge.coopman@karma-test.cl",rolPaciente,casado,masculino,hombre),
            "Fernanda","Coopman","+56985164327","Cónyuge",null,"+56978432651");
        agregarContactoYTelefono(
            crearPaciente("13603416-2","Jorge","Alejandro","De La Hoz","Cea","jorge.delahoz@karma-test.cl",rolPaciente,soltero,masculino,hombre),
            "Carolina","De La Hoz","+56971543268","Hermana",null,"+56951847362");
        agregarContactoYTelefono(
            crearPaciente("8459314-1","Aurora","Del Carmen","Camilo","Camilo","aurora.camilo@karma-test.cl",rolPaciente,casado,femenino,mujer),
            "Luis","Camilo","+56964382175","Padre",null,"+56986234517");
        agregarContactoYTelefono(
            crearPaciente("17075979-6","Camilo","Andres","Cid","Cid","camilo.cid@karma-test.cl",rolPaciente,soltero,masculino,hombre),
            "Rosa","Cid","+56978215436","Madre",null,"+56969751234");
        agregarContactoYTelefono(
            crearPaciente("20047738-3","Camilo","Alejandro","Aguirre","Iza","camilo.aguirre@karma-test.cl",rolPaciente,divorciado,masculino,hombre),
            "Pedro","Aguirre","+56961437285","Padre",null,"+56952386741");
        agregarContactoYTelefono(
            crearPaciente("25587821-2","Jefferson","Alfonso","Alfonso","Bastidas","jefferson.alfonso@karma-test.cl",rolPaciente,soltero,masculino,hombre),
            "María","Bastidas","+56974862531","Madre",null,"+56983147526");
        agregarContactoYTelefono(
            crearPaciente("5570812-6","Pablo","Alfonso","Acevedo","Paz","pablo.acevedo@karma-test.cl",rolPaciente,casado,masculino,hombre),
            "Claudia","Paz","+56988271634","Cónyuge",null,"+56975621438");
        agregarContactoYTelefono(
            crearPaciente("17187706-7","Francisco","Alfonso","Aguilera","Roa","francisco.aguilera@karma-test.cl",rolPaciente,conviviente,masculino,hombre),
            "Isabel","Aguilera","+56963714528","Madre",null,"+56961348275");
        agregarContactoYTelefono(
            crearPaciente("14762962-1","Max","Alfonso","Aguilar","Bilbao","max.aguilar@karma-test.cl",rolPaciente,soltero,masculino,hombre),
            "Sandra","Bilbao","+56951274386","Madre",null,"+56994725163");
        agregarContactoYTelefono(
            crearPaciente("6356740-K","Julio","Alfonso","Abadia","Val","julio.abadia@karma-test.cl",rolPaciente,viudo,masculino,hombre),
            "Carmen","Abadia","+56986341275","Cónyuge",null,"+56957836412");
        agregarContactoYTelefono(
            crearPaciente("18913755-9","Ana","Sofia","Aron","Said","ana.aron@karma-test.cl",rolPaciente,soltero,femenino,mujer),
            "Felipe","Said","+56975628143","Hermano",null,"+56972461583");
        agregarContactoYTelefono(
            crearPaciente("7380941-K","Sofia","Del Carmen","Cid","Cid","sofia.cid@karma-test.cl",rolPaciente,soltero,femenino,mujer),
            "Jorge","Cid","+56961485327","Padre",null,"+56985317426");
        agregarContactoYTelefono(
            crearPaciente("16845419-8","Sofia","Paz","Abarzua","Quezada","sofia.abarzua@karma-test.cl",rolPaciente,casado,femenino,mujer),
            "Marcos","Abarzua","+56984271635","Padre",null,"+56968724135");
        agregarContactoYTelefono(
            crearPaciente("21038573-8","Sofia",null,"Susaeta","De La Paz","sofia.susaeta@karma-test.cl",rolPaciente,soltero,femenino,mujer),
            "Pedro","Susaeta","+56967823541","Hermano",null,"+56951436278");
        agregarContactoYTelefono(
            crearPaciente("19669407-2","Catalina","Paz","Acosta","Duk","catalina.acosta@karma-test.cl",rolPaciente,casado,femenino,mujer),
            "Rodrigo","Duk","+56958417263","Cónyuge",null,"+56974268531");
        agregarContactoYTelefono(
            crearPaciente("18056136-6","Catalina",null,"Badilla","Del Rio","catalina.badilla@karma-test.cl",rolPaciente,divorciado,femenino,mujer),
            "Miguel","Badilla","+56972561834","Padre",null,"+56987153624");
        agregarContactoYTelefono(
            crearPaciente("20492678-6","Catalina","Belen","Cea","Cea","catalina.cea@karma-test.cl",rolPaciente,soltero,femenino,mujer),
            "Carolina","Cea","+56986347152","Madre",null,"+56963827451");
        agregarContactoYTelefono(
            crearPaciente("19069631-6","Catalina","Luz","Contreras","Cid","catalina.contreras@karma-test.cl",rolPaciente,conviviente,femenino,mujer),
            "Luis","Cid","+56951784326","Cónyuge",null,"+56976514382");
        agregarContactoYTelefono(
            crearPaciente("15383109-2","Catalina",null,"Del Rio","Petrowitsch","catalina.delrio@karma-test.cl",rolPaciente,separado,femenino,mujer),
            "Ana","Petrowitsch","+56974213658","Madre",null,"+56952783641");
        agregarContactoYTelefono(
            crearPaciente("19696681-1","Catalina",null,"Gamboa","Del Rio","catalina.gamboa@karma-test.cl",rolPaciente,casado,femenino,mujer),
            "Roberto","Gamboa","+56963581274","Padre",null,"+56989374126");
        agregarContactoYTelefono(
            crearPaciente("9956536-5","Monica","Cecilia","Aro","Roa","monica.aro@karma-test.cl",rolPaciente,casado,femenino,mujer),
            "Juan","Roa","+56987135462","Cónyuge",null,"+56967241853");
        agregarContactoYTelefono(
            crearPaciente("13187938-5","Monica","Del Carmen","Gil","Gil","monica.gil@karma-test.cl",rolPaciente,soltero,femenino,mujer),
            "Pedro","Gil","+56952476318","Hermano",null,"+56983416527");
        agregarContactoYTelefono(
            crearPaciente("5309346-9","Monica","Luz","Moraga","Roa","monica.moraga@karma-test.cl",rolPaciente,divorciado,femenino,mujer),
            "Teresa","Roa","+56965318427","Madre",null,"+56971625438");
        agregarContactoYTelefono(
            crearPaciente("9594134-6","Monica","De La Paz","Pua","Puas","monica.pua@karma-test.cl",rolPaciente,viudo,femenino,mujer),
            "Carlos","Puas","+56978624531","Padre",null,"+56954837261");
        agregarContactoYTelefono(
            crearPaciente("15395183-7","Monica","Patricia","Said","Ale","monica.said@karma-test.cl",rolPaciente,casado,femenino,mujer),
            "Diego","Ale","+56951263748","Hermano",null,"+56986523174");
        agregarContactoYTelefono(
            crearPaciente("7624576-2","Monica","Joy","Yus","Rosenheck","monica.yus@karma-test.cl",rolPaciente,separado,femenino,mujer),
            "Sarah","Rosenheck","+56984537162","Hermana",null,"+56972381546");

        // ── 50 pacientes semilla adicionales (asignados a especialistas para datos históricos) ──

        // Andrea Martínez (15415509-0)
        agregarContactoYTelefono(crearPaciente("22100001-3","Alejandro",null,"Rojas","Vera","alejandro.rojas@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Carmen","Rojas","+56971234500","Madre",null,"+56961234500");
        agregarContactoYTelefono(crearPaciente("22100002-1","Valentina","Paz","Muñoz","Araya","valentina.munoz@karma-test.cl",rolPaciente,casado,femenino,mujer),"Pedro","Muñoz","+56972345600","Padre",null,"+56962345600");
        agregarContactoYTelefono(crearPaciente("22100003-K","Diego","Andrés","Vargas","Reyes","diego.vargas@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Ana","Vargas","+56973456700","Madre",null,"+56963456700");
        agregarContactoYTelefono(crearPaciente("22100004-8","Fernanda",null,"Castro","Pino","fernanda.castro@karma-test.cl",rolPaciente,divorciado,femenino,mujer),"Luis","Castro","+56974567800","Hermano",null,"+56964567800");
        agregarContactoYTelefono(crearPaciente("22100005-6","Sebastián","Ignacio","Moreno","Cruz","sebastian.moreno@karma-test.cl",rolPaciente,conviviente,masculino,hombre),"Rosa","Moreno","+56975678900","Madre",null,"+56965678900");
        agregarContactoYTelefono(crearPaciente("22100006-4","Daniela","Alejandra","Gutiérrez","Soto","daniela.gutierrez@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Marco","Soto","+56976789000","Hermano",null,"+56966789000");

        // Carlos Fuentes (9046104-4)
        agregarContactoYTelefono(crearPaciente("22200001-2","Ricardo","Andrés","Hernández","Flores","ricardo.hernandez@karma-test.cl",rolPaciente,casado,masculino,hombre),"María","Flores","+56977890100","Cónyuge",null,"+56967890100");
        agregarContactoYTelefono(crearPaciente("22200002-0","Carolina",null,"Jiménez","Ortiz","carolina.jimenez@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Jorge","Jiménez","+56978901200","Padre",null,"+56968901200");
        agregarContactoYTelefono(crearPaciente("22200003-9","Matías","Sebastián","López","Molina","matias.lopez@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Carmen","Molina","+56979012300","Madre",null,"+56969012300");
        agregarContactoYTelefono(crearPaciente("22200004-7","Antonia","Paz","Silva","Ramos","antonia.silva@karma-test.cl",rolPaciente,conviviente,femenino,mujer),"Pablo","Ramos","+56970123400","Hermano",null,"+56960123400");
        agregarContactoYTelefono(crearPaciente("22200005-5","Felipe","Eduardo","Torres","Mora","felipe.torres.m@karma-test.cl",rolPaciente,divorciado,masculino,hombre),"Elena","Mora","+56971234501","Madre",null,"+56961234501");
        agregarContactoYTelefono(crearPaciente("22200006-3","Isidora",null,"Vega","Espinoza","isidora.vega@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Antonio","Espinoza","+56972345601","Padre",null,"+56962345601");

        // Valentina Soto (19832515-5)
        agregarContactoYTelefono(crearPaciente("22300001-0","Ignacio","Javier","Ramírez","Peña","ignacio.ramirez.p@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Luisa","Peña","+56973456701","Madre",null,"+56963456701");
        agregarContactoYTelefono(crearPaciente("22300002-9","Sofía","Belén","Cruz","Medina","sofia.cruz.m@karma-test.cl",rolPaciente,casado,femenino,mujer),"Juan","Medina","+56974567801","Cónyuge",null,"+56964567801");
        agregarContactoYTelefono(crearPaciente("22300003-7","Tomás","Esteban","Rojas","Fuentes","tomas.rojas.f@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Patricia","Fuentes","+56975678901","Madre",null,"+56965678901");
        agregarContactoYTelefono(crearPaciente("22300004-5","Camila","Andrea","Vera","Ortega","camila.vera.o@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Roberto","Ortega","+56976789001","Padre",null,"+56966789001");
        agregarContactoYTelefono(crearPaciente("22300005-3","Joaquín","Nicolás","Herrera","Ríos","joaquin.herrera.r@karma-test.cl",rolPaciente,conviviente,masculino,hombre),"Marina","Ríos","+56977890101","Hermana",null,"+56967890101");
        agregarContactoYTelefono(crearPaciente("22300006-1","Valentina","Francisca","Espinoza","Valdes","valentina.espinoza.v@karma-test.cl",rolPaciente,divorciado,femenino,mujer),"César","Valdes","+56978901201","Hermano",null,"+56968901201");

        // Daniela Morales (20111157-9)
        agregarContactoYTelefono(crearPaciente("22400001-8","Emilio",null,"Sánchez","Navarro","emilio.sanchez.n@karma-test.cl",rolPaciente,casado,masculino,hombre),"Isabel","Navarro","+56979012301","Cónyuge",null,"+56969012301");
        agregarContactoYTelefono(crearPaciente("22400002-6","Paula","Catalina","Pérez","Aguirre","paula.perez.a@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Rodrigo","Aguirre","+56970123401","Padre",null,"+56960123401");
        agregarContactoYTelefono(crearPaciente("22400003-4","Nicolás","Andrés","Flores","Bustamante","nicolas.flores.b@karma-test.cl",rolPaciente,casado,masculino,hombre),"Claudia","Bustamante","+56971234502","Cónyuge",null,"+56961234502");
        agregarContactoYTelefono(crearPaciente("22400004-2","Javiera",null,"Morales","Cornejo","javiera.morales.c@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Andrés","Cornejo","+56972345602","Padre",null,"+56962345602");
        agregarContactoYTelefono(crearPaciente("22400005-0","Cristóbal","Ignacio","Díaz","Lagos","cristobal.diaz.l@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Elisa","Lagos","+56973456702","Madre",null,"+56963456702");

        // Roberto González (16037263-K)
        agregarContactoYTelefono(crearPaciente("22500001-5","Marcela",null,"González","Barrera","marcela.gonzalez.b@karma-test.cl",rolPaciente,divorciado,femenino,mujer),"Héctor","Barrera","+56974567802","Hermano",null,"+56964567802");
        agregarContactoYTelefono(crearPaciente("22500002-3","Eduardo","Javier","Muñoz","Paredes","eduardo.munoz.p@karma-test.cl",rolPaciente,casado,masculino,hombre),"Fernanda","Paredes","+56975678902","Cónyuge",null,"+56965678902");
        agregarContactoYTelefono(crearPaciente("22500003-1","Patricia","Alejandra","Soto","Vidal","patricia.soto.v@karma-test.cl",rolPaciente,viudo,femenino,mujer),"Miguel","Vidal","+56976789002","Hijo",null,"+56966789002");
        agregarContactoYTelefono(crearPaciente("22500004-K","Andrés","Felipe","Reyes","Osorio","andres.reyes.o@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Sandra","Osorio","+56977890102","Madre",null,"+56967890102");
        agregarContactoYTelefono(crearPaciente("22500005-8","Lorena",null,"Araya","Contreras","lorena.araya.c@karma-test.cl",rolPaciente,separado,femenino,mujer),"Gustavo","Contreras","+56978901202","Hermano",null,"+56968901202");

        // Sofía Navarro (20722968-7)
        agregarContactoYTelefono(crearPaciente("22600001-3","Mauricio","Esteban","Pizarro","Ugarte","mauricio.pizarro.u@karma-test.cl",rolPaciente,casado,masculino,hombre),"Alejandra","Ugarte","+56979012302","Cónyuge",null,"+56969012302");
        agregarContactoYTelefono(crearPaciente("22600002-1","Verónica","Paz","Carrasco","Mena","veronica.carrasco.m@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Rodrigo","Mena","+56970123402","Hermano",null,"+56960123402");
        agregarContactoYTelefono(crearPaciente("22600003-K","César","Rodrigo","Acuña","Gómez","cesar.acuna.g@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Teresa","Gómez","+56971234503","Madre",null,"+56961234503");
        agregarContactoYTelefono(crearPaciente("22600004-8","Natalia",null,"Bravo","Leiva","natalia.bravo.l@karma-test.cl",rolPaciente,conviviente,femenino,mujer),"Alberto","Leiva","+56972345603","Hermano",null,"+56962345603");
        agregarContactoYTelefono(crearPaciente("22600005-6","Héctor","Andrés","Mena","Fuenzalida","hector.mena.f@karma-test.cl",rolPaciente,divorciado,masculino,hombre),"Carmen","Fuenzalida","+56973456703","Madre",null,"+56963456703");
        agregarContactoYTelefono(crearPaciente("22600006-4","Cecilia","Lorena","Vargas","Jara","cecilia.vargas.j@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Felipe","Jara","+56974567803","Hermano",null,"+56964567803");

        // Camila Torres (20361946-4)
        agregarContactoYTelefono(crearPaciente("22700001-1","Lucas","Matías","Robles","Palma","lucas.robles.p@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Rosa","Palma","+56975678903","Madre",null,"+56965678903");
        agregarContactoYTelefono(crearPaciente("22700002-K","Gabriela","Sofía","Ossa","Herrera","gabriela.ossa.h@karma-test.cl",rolPaciente,casado,femenino,mujer),"Carlos","Herrera","+56976789003","Cónyuge",null,"+56966789003");
        agregarContactoYTelefono(crearPaciente("22700003-8","Rodrigo","Alejandro","Leal","Álvarez","rodrigo.leal.a@karma-test.cl",rolPaciente,soltero,masculino,hombre),"María","Álvarez","+56977890103","Madre",null,"+56967890103");
        agregarContactoYTelefono(crearPaciente("22700004-6","Pamela",null,"Urrutia","Henríquez","pamela.urrutia.h@karma-test.cl",rolPaciente,divorciado,femenino,mujer),"Jorge","Henríquez","+56978901203","Padre",null,"+56968901203");
        agregarContactoYTelefono(crearPaciente("22700005-4","Benjamín","Nicolás","Fuentes","Tapia","benjamin.fuentes.t@karma-test.cl",rolPaciente,conviviente,masculino,hombre),"Luisa","Tapia","+56979012303","Hermana",null,"+56969012303");
        agregarContactoYTelefono(crearPaciente("22700006-2","Francisca","Andrea","Sepúlveda","Riquelme","francisca.sepulveda.r@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Sergio","Riquelme","+56970123403","Hermano",null,"+56960123403");

        // Felipe Ramírez (13555737-4)
        agregarContactoYTelefono(crearPaciente("22800001-9","Gonzalo","Esteban","Ibáñez","Castillo","gonzalo.ibanez.c@karma-test.cl",rolPaciente,casado,masculino,hombre),"Beatriz","Castillo","+56971234504","Cónyuge",null,"+56961234504");
        agregarContactoYTelefono(crearPaciente("22800002-7","Macarena",null,"Sanhueza","Miranda","macarena.sanhueza.m@karma-test.cl",rolPaciente,casado,femenino,mujer),"Rodrigo","Miranda","+56972345604","Cónyuge",null,"+56962345604");
        agregarContactoYTelefono(crearPaciente("22800003-5","Alberto","Cristóbal","Zúñiga","Cifuentes","alberto.zuniga.c@karma-test.cl",rolPaciente,casado,masculino,hombre),"Paula","Cifuentes","+56973456704","Cónyuge",null,"+56963456704");
        agregarContactoYTelefono(crearPaciente("22800004-3","Constanza","Paz","Olivares","Valdés","constanza.olivares.v@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Ernesto","Valdés","+56974567804","Padre",null,"+56964567804");
        agregarContactoYTelefono(crearPaciente("22800005-1","Claudio","Javier","Peñaloza","Espinace","claudio.penaloza.e@karma-test.cl",rolPaciente,casado,masculino,hombre),"Viviana","Espinace","+56975678904","Cónyuge",null,"+56965678904");
        agregarContactoYTelefono(crearPaciente("22800006-K","Javiera","Isabel","Cárdenas","Núñez","javiera.cardenas.n@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Daniel","Núñez","+56976789004","Hermano",null,"+56966789004");

        // Isabel Contreras (12669519-5)
        agregarContactoYTelefono(crearPaciente("22900001-6","Sebastián","Alonso","Villalobos","Quijada","sebastian.villalobos.q@karma-test.cl",rolPaciente,casado,masculino,hombre),"Marcela","Quijada","+56977890104","Cónyuge",null,"+56967890104");
        agregarContactoYTelefono(crearPaciente("22900002-4","María","José","Cisternas","Pedreros","maria.cisternas.p@karma-test.cl",rolPaciente,soltero,femenino,mujer),"Roberto","Pedreros","+56978901204","Padre",null,"+56968901204");
        agregarContactoYTelefono(crearPaciente("22900003-2","Alejandro","Tomás","Millán","Cortés","alejandro.millan.c@karma-test.cl",rolPaciente,soltero,masculino,hombre),"Carmen","Cortés","+56979012304","Madre",null,"+56969012304");
        agregarContactoYTelefono(crearPaciente("22900004-0","Renata",null,"Poblete","Ávila","renata.poblete.a@karma-test.cl",rolPaciente,conviviente,femenino,mujer),"Rodrigo","Ávila","+56970123404","Hermano",null,"+56960123404");

        log.info("Pacientes semilla verificados.");
    }

    private EstadoCivil ec(String nombre) {
        return estadoCivilRepository.findByNombre(nombre)
                .orElseThrow(() -> new IllegalStateException("EstadoCivil no encontrado: " + nombre));
    }

    private SexoBiologico sb(String nombre) {
        return sexoBiologicoRepository.findByNombre(nombre)
                .orElseThrow(() -> new IllegalStateException("SexoBiologico no encontrado: " + nombre));
    }

    private Genero gen(String nombre) {
        return generoRepository.findByNombre(nombre)
                .orElseThrow(() -> new IllegalStateException("Genero no encontrado: " + nombre));
    }

    private Usuario crearPaciente(String rut, String priNombre, String segNombre,
                                   String priApellido, String segApellido,
                                   String email, Rol rol,
                                   EstadoCivil estadoCivil, SexoBiologico sexoBiologico, Genero genero) {
        if (usuarioRepository.existsByRut(rut)) {
            usuarioRepository.findById(rut).ifPresent(u -> {
                boolean changed = false;
                if (u.getEstadoCivil() == null) { u.setEstadoCivil(estadoCivil); changed = true; }
                if (u.getSexoBiologico() == null) { u.setSexoBiologico(sexoBiologico); changed = true; }
                if (u.getGenero() == null) { u.setGenero(genero); changed = true; }
                if (changed) usuarioRepository.save(u);
            });
            return usuarioRepository.findById(rut).orElse(null);
        }
        return usuarioRepository.save(Usuario.builder()
                .rut(rut)
                .priNombreUsuario(priNombre)
                .segNombreUsuario(segNombre)
                .priApellidoUsuario(priApellido)
                .segApellidoUsuario(segApellido)
                .email(email)
                .password(passwordEncoder.encode(priNombre + "1234"))
                .rol(rol)
                .estadoCivil(estadoCivil)
                .sexoBiologico(sexoBiologico)
                .genero(genero)
                .activo(true)
                .build());
    }

    // -------------------------------------------------
    // Contacto de emergencia y teléfono
    // -------------------------------------------------

    private void agregarContactoYTelefono(Usuario usuario,
            String contactoNombre, String contactoApellido,
            String contactoTelefono, String contactoRelacion, String contactoEmail,
            String telefono) {
        if (usuario == null) return;
        if (!contactoEmergenciaRepository.existsByUsuarioRut(usuario.getRut())) {
            contactoEmergenciaRepository.save(ContactoEmergencia.builder()
                    .nombre(contactoNombre)
                    .apellido(contactoApellido)
                    .telefono(contactoTelefono)
                    .relacion(contactoRelacion)
                    .email(contactoEmail)
                    .usuario(usuario)
                    .build());
        }
        if (usuarioTelefonoRepository.findByUsuarioRut(usuario.getRut()).isEmpty()) {
            usuarioTelefonoRepository.save(UsuarioTelefono.builder()
                    .usuario(usuario)
                    .numero(telefono)
                    .tipo("PRINCIPAL")
                    .esPrincipal(true)
                    .build());
        }
    }

    // -------------------------------------------------
    // Ubicaciones geograficas (Chile)
    // -------------------------------------------------

    private void seedUbicaciones() {
        if (paisRepository.count() > 0) { log.info("Ubicaciones: ya existen, omitiendo."); return; }

        Pais chile = paisRepository.save(Pais.builder().nombrePais("Chile").build());

        seedRegion(chile, "Arica y Parinacota",
            Map.entry("Arica", List.of("Arica", "Camarones", "General Lagos", "Putre")));

        seedRegion(chile, "Tarapaca",
            Map.entry("Iquique", List.of("Iquique", "Alto Hospicio", "Camina", "Colchane", "Huara", "Pica", "Pozo Almonte")));

        seedRegion(chile, "Antofagasta",
            Map.entry("Antofagasta", List.of("Antofagasta", "Calama", "Mejillones", "Ollague", "San Pedro de Atacama", "Sierra Gorda", "Taltal", "Tocopilla", "Maria Elena")));

        seedRegion(chile, "Atacama",
            Map.entry("Copiapo", List.of("Copiapo", "Caldera", "Tierra Amarilla", "Chanaral", "Diego de Almagro", "Freirina", "Huasco", "Vallenar", "Alto del Carmen")));

        seedRegion(chile, "Coquimbo",
            Map.entry("La Serena", List.of("La Serena", "Coquimbo", "Andacollo", "La Higuera", "Paiguano", "Vicuna", "Illapel", "Canela", "Los Vilos", "Salamanca", "Ovalle", "Combarbala", "Monte Patria", "Punitaqui", "Rio Hurtado")));

        Region valpo = seedRegion(chile, "Valparaiso", null);
        seedCiudad(valpo, "Valparaiso",
            List.of("Valparaiso", "Vina del Mar", "Concon", "Quintero", "Puchuncavi"));
        seedCiudad(valpo, "San Antonio",
            List.of("San Antonio", "Algarrobo", "Cartagena", "El Quisco", "El Tabo", "Santo Domingo"));
        seedCiudad(valpo, "Los Andes",
            List.of("Los Andes", "Calle Larga", "Rinconada", "San Esteban"));
        seedCiudad(valpo, "Quillota",
            List.of("Quillota", "Calera", "Hijuelas", "La Cruz", "Limache", "Nogales", "Olmue"));
        seedCiudad(valpo, "San Felipe",
            List.of("San Felipe", "Catemu", "Llaillay", "Panquehue", "Putaendo", "Santa Maria"));

        Region metro = seedRegion(chile, "Metropolitana de Santiago", null);
        seedCiudad(metro, "Santiago",
            List.of("Santiago", "Cerrillos", "Cerro Navia", "Conchali", "El Bosque",
                    "Estacion Central", "Huechuraba", "Independencia", "La Cisterna", "La Florida",
                    "La Granja", "La Pintana", "La Reina", "Las Condes", "Lo Barnechea",
                    "Lo Espejo", "Lo Prado", "Macul", "Maipu", "Nunoa",
                    "Padre Hurtado", "Penaflor", "Penalolen", "Providencia", "Pudahuel",
                    "Puente Alto", "Quilicura", "Quinta Normal", "Recoleta", "Renca",
                    "San Bernardo", "San Joaquin", "San Miguel", "San Ramon", "Vitacura",
                    "Colina", "Lampa", "Tiltil", "Buin", "Calera de Tango", "Paine",
                    "El Monte", "Isla de Maipo", "Melipilla", "Alhue", "Curacavi", "Maria Pinto",
                    "San Pedro", "Pirque", "San Jose de Maipo"));
        seedCiudad(metro, "Talagante",
            List.of("Talagante", "El Monte", "Isla de Maipo", "Padre Hurtado", "Penaflor"));

        seedRegion(chile, "O'Higgins",
            Map.entry("Rancagua", List.of("Rancagua", "Codegua", "Coinco", "Coltauco", "Donihue",
                    "Graneros", "Las Cabras", "Machali", "Malloa", "Mostazal",
                    "Olivar", "Peumo", "Pichidegua", "Quinta de Tilcoco", "Rengo",
                    "Requinoa", "San Vicente", "Pichilemu", "La Estrella",
                    "Litueche", "Marchihue", "Navidad", "Paredones", "San Fernando",
                    "Chepica", "Chimbarongo", "Lolol", "Nancagua", "Palmilla", "Peralillo",
                    "Placilla", "Pumanque", "Santa Cruz")));

        seedRegion(chile, "Maule",
            Map.entry("Talca", List.of("Talca", "Curepto", "Constitucion", "Empedrado", "Maule",
                    "Pelarco", "Pencahue", "Rio Claro", "San Clemente", "San Rafael",
                    "Cauquenes", "Chanco", "Pelluhue", "Curico", "Hualane",
                    "Licanten", "Molina", "Rauco", "Romeral", "Sagrada Familia",
                    "Teno", "Vichuquen", "Linares", "Colbun", "Longavi",
                    "Parral", "Retiro", "San Javier", "Villa Alegre", "Yerbas Buenas")));

        seedRegion(chile, "Nuble",
            Map.entry("Chillan", List.of("Chillan", "Chillan Viejo", "Bulnes", "Cobquecura",
                    "Coelemu", "Coihueco", "El Carmen", "Ninhue", "Niquen",
                    "Pemuco", "Pinto", "Portezuelo", "Quillon", "Quirihue",
                    "Ranquil", "San Carlos", "San Fabian", "San Ignacio",
                    "San Nicolas", "Treguaco", "Yungay")));

        Region biobio = seedRegion(chile, "Biobio", null);
        seedCiudad(biobio, "Concepcion",
            List.of("Concepcion", "Coronel", "Chiguayante", "Florida", "Hualpen",
                    "Hualqui", "Lota", "Penco", "San Pedro de la Paz",
                    "Santa Juana", "Talcahuano", "Tome"));
        seedCiudad(biobio, "Los Angeles",
            List.of("Los Angeles", "Alto Biobio", "Antuco", "Cabrero", "Laja",
                    "Mulchen", "Nacimiento", "Negrete", "Quilaco", "Quilleco",
                    "San Rosendo", "Santa Barbara", "Tucapel", "Yumbel"));

        seedRegion(chile, "La Araucania",
            Map.entry("Temuco", List.of("Temuco", "Carahue", "Cunco", "Curarrehue", "Freire",
                    "Galvarino", "Gorbea", "Lautaro", "Loncoche", "Melipeuco",
                    "Nueva Imperial", "Padre Las Casas", "Perquenco", "Pitrufquen",
                    "Pucon", "Saavedra", "Teodoro Schmidt", "Tolten", "Vilcun",
                    "Villarrica", "Angol", "Collipulli", "Curacautin", "Ercilla",
                    "Lonquimay", "Los Sauces", "Lumaco", "Puren", "Renaico", "Traiguen",
                    "Victoria")));

        seedRegion(chile, "Los Rios",
            Map.entry("Valdivia", List.of("Valdivia", "Corral", "Futrono", "La Union",
                    "Lago Ranco", "Lanco", "Los Lagos", "Mafil", "Mariquina",
                    "Paillaco", "Panguipulli", "Rio Bueno")));

        Region losLagos = seedRegion(chile, "Los Lagos", null);
        seedCiudad(losLagos, "Puerto Montt",
            List.of("Puerto Montt", "Calbuco", "Cochamo", "Fresia", "Frutillar",
                    "Los Muermos", "Llanquihue", "Maullin", "Puerto Varas",
                    "Castro", "Ancud", "Chonchi", "Curaco de Velez", "Dalcahue",
                    "Puqueldon", "Queilen", "Quellon", "Quemchi", "Quinchao",
                    "Osorno", "Puerto Octay", "Purranque", "Puyehue", "Rio Negro",
                    "San Juan de la Costa", "San Pablo"));
        seedCiudad(losLagos, "Palena",
            List.of("Chaiten", "Futaleufu", "Hualaihe", "Palena"));

        seedRegion(chile, "Aysen",
            Map.entry("Coyhaique", List.of("Coyhaique", "Lago Verde", "Aysen", "Cisnes",
                    "Guaitecas", "Cochrane", "O'Higgins", "Tortel",
                    "Chile Chico", "Rio Ibanez")));

        seedRegion(chile, "Magallanes",
            Map.entry("Punta Arenas", List.of("Punta Arenas", "Laguna Blanca", "Rio Verde",
                    "San Gregorio", "Cabo de Hornos", "Antartica", "Porvenir",
                    "Primavera", "Timaukel", "Natales", "Torres del Paine")));

        log.info("Ubicaciones geograficas de Chile insertadas.");
    }

    // -------------------------------------------------
    // Helpers
    // -------------------------------------------------

    private Region seedRegion(Pais pais, String nombreRegion, Map.Entry<String, List<String>> ciudadYComunas) {
        Region region = regionRepository.save(
            Region.builder().nombreRegion(nombreRegion).pais(pais).build()
        );
        if (ciudadYComunas != null) {
            seedCiudad(region, ciudadYComunas.getKey(), ciudadYComunas.getValue());
        }
        return region;
    }

    private Ciudad seedCiudad(Region region, String nombreCiudad, List<String> comunas) {
        Ciudad ciudad = ciudadRepository.save(
            Ciudad.builder().nombreCiudad(nombreCiudad).region(region).build()
        );
        comunas.forEach(nombreComuna -> comunaRepository.save(
            Comuna.builder().nombreComuna(nombreComuna).ciudad(ciudad).build()
        ));
        return ciudad;
    }
}
