package com.example.karma.sesion.services;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.agenda.models.entities.EstadoBloque;
import java.math.BigDecimal;
import com.example.karma.agenda.repositories.BloqueHorarioRepository;
import com.example.karma.especialista.models.entities.EspecialistaServicio;
import com.example.karma.especialista.repositories.EspecialistaServicioRepository;
import com.example.karma.exception.BadRequestException;
import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.sesion.models.entities.EstadoSesion;
import com.example.karma.sesion.models.entities.Sesion;
import com.example.karma.sesion.models.requests.CambiarEspecialistaRequest;
import com.example.karma.sesion.models.requests.SesionRequest;
import com.example.karma.sesion.models.requests.SesionUpdateRequest;
import com.example.karma.sesion.repositories.SesionRepository;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.UsuarioRepository;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.especialista.models.entities.Especialista;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SesionServiceImpl implements SesionService {

    private final SesionRepository sesionRepository;
    private final BloqueHorarioRepository bloqueRepository;
    private final EspecialistaServicioRepository especialistaServicioRepository;
    private final UsuarioRepository usuarioRepository;
    private final EspecialistaRepository especialistaRepository;
    private final MailService mailService;

    private Usuario getUsuarioFromAuth(Authentication authentication) {
        return usuarioRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }

    @Override
    @Transactional
    public Sesion agendar(Authentication authentication, SesionRequest request) {
        Usuario paciente = getUsuarioFromAuth(authentication);

        BloqueHorario bloque = bloqueRepository.findById(request.getBloqueHorarioId())
                .orElseThrow(() -> new ResourceNotFoundException("BloqueHorario", request.getBloqueHorarioId()));

        if (bloque.getEstado() != EstadoBloque.LIBRE) {
            throw new BadRequestException("El bloque horario seleccionado no está disponible");
        }

        EspecialistaServicio especialistaServicio = especialistaServicioRepository
                .findById(request.getEspecialistaServicioId())
                .orElseThrow(() -> new ResourceNotFoundException("EspecialistaServicio", request.getEspecialistaServicioId()));

        bloque.setEstado(EstadoBloque.OCUPADO);
        bloqueRepository.save(bloque);

        Especialista especialista = especialistaRepository.findById(bloque.getEspecialista().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Especialista", bloque.getEspecialista().getId()));

        BigDecimal precioFinal = resolverPrecio(especialista, request.getTipoCobertura(), request.getTipoSesion());

        Sesion sesion = Sesion.builder()
                .paciente(paciente)
                .especialista(especialista)
                .bloqueHorario(bloque)
                .especialistaServicio(especialistaServicio)
                .precioFinal(precioFinal)
                .tipoCobertura(request.getTipoCobertura())
                .notas(request.getNotas())
                .estado(EstadoSesion.PENDIENTE)
                .build();

        sesion = sesionRepository.save(sesion);

        // Reload con EntityGraph para que Jackson pueda serializar las relaciones lazy
        final Long sesionId = sesion.getId();
        Sesion sesionCompleta = sesionRepository.findById(sesionId)
                .orElseThrow(() -> new ResourceNotFoundException("Sesion", sesionId));

        mailService.enviarConfirmacionSesion(sesionCompleta);

        return sesionCompleta;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Sesion> getMisSesiones(Authentication authentication) {
        Usuario paciente = getUsuarioFromAuth(authentication);
        return sesionRepository.findByPacienteRutOrderByFechaCreacionDesc(paciente.getRut());
    }

    @Override
    @Transactional(readOnly = true)
    public List<Sesion> getMisPacientes(Authentication authentication) {
        Usuario usuario = getUsuarioFromAuth(authentication);
        Especialista especialista = especialistaRepository.findByUsuarioRut(usuario.getRut())
                .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));
        return sesionRepository.findByEspecialistaIdOrderByFechaCreacionDesc(especialista.getId());
    }

    @Override
    @Transactional
    public Sesion updateSesion(Long id, SesionUpdateRequest request) {
        Sesion sesion = sesionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sesion", id));

        sesion.setEstado(request.getEstado());
        if (request.getNotas() != null) sesion.setNotas(request.getNotas());
        if (request.getPrecioFinal() != null) sesion.setPrecioFinal(request.getPrecioFinal());

        return sesionRepository.save(sesion);
    }

    @Override
    @Transactional
    public Sesion cancelarSesion(Authentication authentication, Long id) {
        Sesion sesion = sesionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sesion", id));

        if (sesion.getEstado() == EstadoSesion.CANCELADA) {
            throw new BadRequestException("La sesión ya está cancelada");
        }
        if (sesion.getEstado() == EstadoSesion.COMPLETADA) {
            throw new BadRequestException("No se puede cancelar una sesión completada");
        }

        sesion.setEstado(EstadoSesion.CANCELADA);

        BloqueHorario bloque = sesion.getBloqueHorario();
        bloque.setEstado(EstadoBloque.LIBRE);
        bloqueRepository.save(bloque);

        return sesionRepository.save(sesion);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Sesion> getAllSesiones() {
        return sesionRepository.findAllByOrderByFechaCreacionDesc();
    }

    @Override
    @Transactional
    public Sesion cambiarEspecialista(Long sesionId, CambiarEspecialistaRequest request) {
        Sesion sesion = sesionRepository.findById(sesionId)
                .orElseThrow(() -> new ResourceNotFoundException("Sesion", sesionId));

        if (sesion.getEstado() == EstadoSesion.CANCELADA || sesion.getEstado() == EstadoSesion.COMPLETADA) {
            throw new BadRequestException("No se puede cambiar el especialista de una sesión " + sesion.getEstado().name().toLowerCase());
        }

        Especialista nuevoEspecialista = especialistaRepository.findById(request.getEspecialistaId())
                .orElseThrow(() -> new ResourceNotFoundException("Especialista", request.getEspecialistaId()));

        EspecialistaServicio nuevoEspecialistaServicio = especialistaServicioRepository.findById(request.getEspecialistaServicioId())
                .orElseThrow(() -> new ResourceNotFoundException("EspecialistaServicio", request.getEspecialistaServicioId()));

        if (!nuevoEspecialistaServicio.getEspecialista().getId().equals(request.getEspecialistaId())) {
            throw new BadRequestException("El servicio no pertenece al especialista seleccionado");
        }

        BloqueHorario nuevoBloque = bloqueRepository.findById(request.getBloqueHorarioId())
                .orElseThrow(() -> new ResourceNotFoundException("BloqueHorario", request.getBloqueHorarioId()));

        if (nuevoBloque.getEstado() != EstadoBloque.LIBRE) {
            throw new BadRequestException("El bloque horario seleccionado no está disponible");
        }

        if (!nuevoBloque.getEspecialista().getId().equals(request.getEspecialistaId())) {
            throw new BadRequestException("El bloque horario no pertenece al especialista seleccionado");
        }

        // Free old block
        BloqueHorario bloqueAnterior = sesion.getBloqueHorario();
        bloqueAnterior.setEstado(EstadoBloque.LIBRE);
        bloqueRepository.save(bloqueAnterior);

        // Occupy new block
        nuevoBloque.setEstado(EstadoBloque.OCUPADO);
        bloqueRepository.save(nuevoBloque);

        sesion.setEspecialista(nuevoEspecialista);
        sesion.setBloqueHorario(nuevoBloque);
        sesion.setEspecialistaServicio(nuevoEspecialistaServicio);

        return sesionRepository.save(sesion);
    }

    private BigDecimal resolverPrecio(Especialista especialista, String tipoCobertura, String tipoSesion) {
        boolean esFamiliar = "FAMILIAR".equalsIgnoreCase(tipoSesion);
        Integer valor = null;
        if ("FONASA".equalsIgnoreCase(tipoCobertura)) {
            valor = esFamiliar
                    ? especialista.getValorTerapiaFamiliarFonasa()
                    : especialista.getValorTerapiaIndividualFonasa();
        } else if ("ISAPRE".equalsIgnoreCase(tipoCobertura)) {
            valor = esFamiliar
                    ? especialista.getValorTerapiaFamiliarIsapre()
                    : especialista.getValorTerapiaIndividualIsapre();
        } else if ("PARTICULAR".equalsIgnoreCase(tipoCobertura)) {
            valor = esFamiliar
                    ? especialista.getValorTerapiaFamiliarParticular()
                    : especialista.getValorTerapiaIndividualParticular();
        }
        return valor != null ? new BigDecimal(valor) : BigDecimal.ZERO;
    }
}
