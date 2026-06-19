package com.example.karma.agenda.services;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.agenda.models.entities.EstadoBloque;
import com.example.karma.agenda.repositories.BloqueHorarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class BloqueScheduler {

    private final BloqueHorarioRepository bloqueRepository;

    /**
     * Cada hora revisa bloques LIBRE cuyo horario ya venció
     * y los marca como NO_AGENDADO.
     */
    @Scheduled(fixedDelay = 3_600_000)
    @Transactional
    public void marcarBloquesLibresVencidos() {
        LocalDate hoy   = LocalDate.now();
        LocalTime ahora = LocalTime.now();

        List<BloqueHorario> vencidos = bloqueRepository.findBloquesLibresVencidos(hoy, ahora);

        if (!vencidos.isEmpty()) {
            vencidos.forEach(b -> b.setEstado(EstadoBloque.NO_AGENDADO));
            bloqueRepository.saveAll(vencidos);
            log.info("BloqueScheduler: {} bloques LIBRE vencidos marcados como NO_AGENDADO", vencidos.size());
        }
    }
}
