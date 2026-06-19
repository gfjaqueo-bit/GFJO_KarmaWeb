package com.example.karma.sesion.services;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.sesion.models.entities.EstadoSesion;
import com.example.karma.sesion.models.entities.Sesion;
import com.example.karma.sesion.repositories.SesionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class SesionScheduler {

    private final SesionRepository sesionRepository;

    /**
     * Cada 60 segundos revisa sesiones PENDIENTE cuyo bloque ya pasó
     * y las marca como CADUCADA.
     */
    @Scheduled(fixedDelay = 60_000)
    @Transactional
    public void caducarSesionesPendientes() {
        LocalDateTime ahora = LocalDateTime.now();
        List<Sesion> pendientes = sesionRepository.findByEstado(EstadoSesion.PENDIENTE);

        for (Sesion sesion : pendientes) {
            BloqueHorario bloque = sesion.getBloqueHorario();
            if (bloque == null || bloque.getFecha() == null || bloque.getHoraFin() == null) continue;

            LocalDateTime finSesion = LocalDateTime.of(bloque.getFecha(), bloque.getHoraFin());
            if (ahora.isAfter(finSesion)) {
                sesion.setEstado(EstadoSesion.CADUCADA);
                sesionRepository.save(sesion);
            }
        }
    }
}
