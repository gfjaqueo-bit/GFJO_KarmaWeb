package com.example.karma.agenda.services;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.agenda.models.requests.BloqueHorarioLoteRequest;
import com.example.karma.agenda.models.requests.BloqueHorarioRequest;
import com.example.karma.agenda.models.requests.BloqueUpdateRequest;
import org.springframework.security.core.Authentication;

import java.time.LocalDate;
import java.util.List;

public interface AgendaService {

    List<BloqueHorario> getBloquesLibresByEspecialista(Long especialistaId);

    List<BloqueHorario> getMisBloques(Authentication authentication);

    BloqueHorario createBloque(Authentication authentication, BloqueHorarioRequest request);

    List<BloqueHorario> createBloqueLote(Authentication authentication, BloqueHorarioLoteRequest request);

    BloqueHorario updateBloque(Authentication authentication, Long id, BloqueUpdateRequest request);

    void deleteBloque(Authentication authentication, Long id);

    List<Long> getEspecialistasDisponibles(LocalDate fecha, String horario);
}
