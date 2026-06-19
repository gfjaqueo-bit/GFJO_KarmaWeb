package com.example.karma.agenda.services;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.agenda.models.entities.EstadoBloque;
import com.example.karma.agenda.models.requests.BloqueHorarioLoteRequest;
import com.example.karma.agenda.models.requests.BloqueHorarioRequest;
import com.example.karma.agenda.models.requests.BloqueUpdateRequest;
import com.example.karma.agenda.repositories.BloqueHorarioRepository;
import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.exception.BadRequestException;
import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AgendaServiceImpl implements AgendaService {

    private final BloqueHorarioRepository bloqueRepository;
    private final EspecialistaRepository especialistaRepository;
    private final UsuarioRepository usuarioRepository;

    private Especialista getEspecialistaFromAuth(Authentication authentication) {
        String email = authentication.getName();
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        return especialistaRepository.findByUsuarioRut(usuario.getRut())
                .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado para el usuario autenticado"));
    }

    @Override
    public List<BloqueHorario> getBloquesLibresByEspecialista(Long especialistaId) {
        return bloqueRepository.findByEspecialistaIdAndEstado(especialistaId, EstadoBloque.LIBRE);
    }

    @Override
    public List<BloqueHorario> getMisBloques(Authentication authentication) {
        Especialista especialista = getEspecialistaFromAuth(authentication);
        return bloqueRepository.findByEspecialistaId(especialista.getId());
    }

    @Override
    @Transactional
    public BloqueHorario createBloque(Authentication authentication, BloqueHorarioRequest request) {
        Especialista especialista = getEspecialistaFromAuth(authentication);

        if (request.getHoraFin().isBefore(request.getHoraInicio()) ||
                request.getHoraFin().equals(request.getHoraInicio())) {
            throw new BadRequestException("La hora de fin debe ser posterior a la hora de inicio");
        }

        boolean solapado = bloqueRepository
                .existsByEspecialistaIdAndFechaAndHoraInicioLessThanAndHoraFinGreaterThan(
                        especialista.getId(), request.getFecha(),
                        request.getHoraFin(), request.getHoraInicio()
                );
        if (solapado) {
            throw new BadRequestException("Ya existe un bloque que se solapa con el horario indicado");
        }

        EstadoBloque estadoFinal = (request.getEstado() == EstadoBloque.BLOQUEADO)
                ? EstadoBloque.BLOQUEADO
                : EstadoBloque.LIBRE;

        boolean esLibre = estadoFinal == EstadoBloque.LIBRE;

        BloqueHorario bloque = BloqueHorario.builder()
                .fecha(request.getFecha())
                .horaInicio(request.getHoraInicio())
                .horaFin(request.getHoraFin())
                .estado(estadoFinal)
                .modalidad(esLibre ? request.getModalidad() : null)
                .tipoAtencion(esLibre ? request.getTipoAtencion() : null)
                .aceptaFonasa(esLibre && Boolean.TRUE.equals(request.getAceptaFonasa()))
                .precioFonasa(esLibre ? request.getPrecioFonasa() : null)
                .aceptaIsapre(esLibre && Boolean.TRUE.equals(request.getAceptaIsapre()))
                .precioIsapre(esLibre ? request.getPrecioIsapre() : null)
                .aceptaParticular(esLibre && Boolean.TRUE.equals(request.getAceptaParticular()))
                .precioParticular(esLibre ? request.getPrecioParticular() : null)
                .especialista(especialista)
                .build();

        return bloqueRepository.save(bloque);
    }

    @Override
    @Transactional
    public List<BloqueHorario> createBloqueLote(Authentication authentication, BloqueHorarioLoteRequest request) {
        Especialista especialista = getEspecialistaFromAuth(authentication);

        if (request.getHoraFin().isBefore(request.getHoraInicio()) ||
                request.getHoraFin().equals(request.getHoraInicio())) {
            throw new BadRequestException("La hora de fin debe ser posterior a la hora de inicio");
        }

        List<BloqueHorario> bloques = new ArrayList<>();
        LocalTime inicio = request.getHoraInicio();

        while (inicio.plusMinutes(request.getDuracionMinutos()).compareTo(request.getHoraFin()) <= 0) {
            LocalTime fin = inicio.plusMinutes(request.getDuracionMinutos());

            boolean solapado = bloqueRepository
                    .existsByEspecialistaIdAndFechaAndHoraInicioLessThanAndHoraFinGreaterThan(
                            especialista.getId(), request.getFecha(), fin, inicio
                    );

            if (!solapado) {
                BloqueHorario bloque = BloqueHorario.builder()
                        .fecha(request.getFecha())
                        .horaInicio(inicio)
                        .horaFin(fin)
                        .estado(EstadoBloque.LIBRE)
                        .especialista(especialista)
                        .build();
                bloques.add(bloqueRepository.save(bloque));
            }

            inicio = fin;
        }

        if (bloques.isEmpty()) {
            throw new BadRequestException("No se pudieron crear bloques: todos los horarios se solapan con bloques existentes");
        }

        return bloques;
    }

    @Override
    @Transactional
    public BloqueHorario updateBloque(Authentication authentication, Long id, BloqueUpdateRequest request) {
        Especialista especialista = getEspecialistaFromAuth(authentication);
        BloqueHorario bloque = bloqueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BloqueHorario", id));

        if (!bloque.getEspecialista().getId().equals(especialista.getId())) {
            throw new BadRequestException("No tienes permiso para modificar este bloque");
        }

        if (request.getEstado() == EstadoBloque.OCUPADO) {
            throw new BadRequestException("No se puede marcar un bloque como OCUPADO directamente");
        }

        if (bloque.getEstado() == EstadoBloque.OCUPADO) {
            throw new BadRequestException("No se puede modificar un bloque que está OCUPADO");
        }

        bloque.setEstado(request.getEstado());

        if (bloque.getEstado() == EstadoBloque.LIBRE) {
            bloque.setModalidad(request.getModalidad());
            bloque.setTipoAtencion(request.getTipoAtencion());
            bloque.setAceptaFonasa(Boolean.TRUE.equals(request.getAceptaFonasa()));
            bloque.setPrecioFonasa(request.getPrecioFonasa());
            bloque.setAceptaIsapre(Boolean.TRUE.equals(request.getAceptaIsapre()));
            bloque.setPrecioIsapre(request.getPrecioIsapre());
            bloque.setAceptaParticular(Boolean.TRUE.equals(request.getAceptaParticular()));
            bloque.setPrecioParticular(request.getPrecioParticular());
        } else {
            bloque.setModalidad(null);
            bloque.setTipoAtencion(null);
            bloque.setAceptaFonasa(false);
            bloque.setPrecioFonasa(null);
            bloque.setAceptaIsapre(false);
            bloque.setPrecioIsapre(null);
            bloque.setAceptaParticular(false);
            bloque.setPrecioParticular(null);
        }

        return bloqueRepository.save(bloque);
    }

    @Override
    public List<Long> getEspecialistasDisponibles(LocalDate fecha, String horario) {
        if (fecha == null && horario == null) {
            return bloqueRepository.findEspecialistaIdsConBloquesLibres(LocalDate.now());
        }
        if (fecha != null && horario == null) {
            return bloqueRepository.findEspecialistaIdsDisponiblesEnDia(fecha);
        }
        LocalTime horaMin;
        LocalTime horaMax;
        switch (horario.toUpperCase()) {
            case "MANANA"   -> { horaMin = LocalTime.of(7, 0);  horaMax = LocalTime.of(12, 0); }
            case "MEDIODIA" -> { horaMin = LocalTime.of(12, 0); horaMax = LocalTime.of(16, 0); }
            case "TARDE"    -> { horaMin = LocalTime.of(16, 0); horaMax = LocalTime.of(21, 0); }
            default         -> { horaMin = LocalTime.of(0, 0);  horaMax = LocalTime.of(23, 59); }
        }
        LocalDate fechaEfectiva = fecha != null ? fecha : LocalDate.now();
        return bloqueRepository.findEspecialistaIdsDisponiblesEnHorario(fechaEfectiva, horaMin, horaMax);
    }

    @Override
    @Transactional
    public void deleteBloque(Authentication authentication, Long id) {
        Especialista especialista = getEspecialistaFromAuth(authentication);
        BloqueHorario bloque = bloqueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BloqueHorario", id));

        if (!bloque.getEspecialista().getId().equals(especialista.getId())) {
            throw new BadRequestException("No tienes permiso para eliminar este bloque");
        }

        if (bloque.getEstado() == EstadoBloque.OCUPADO) {
            throw new BadRequestException("No se puede eliminar un bloque que está OCUPADO");
        }

        bloqueRepository.delete(bloque);
    }
}
