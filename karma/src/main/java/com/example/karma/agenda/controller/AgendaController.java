package com.example.karma.agenda.controller;

import com.example.karma.agenda.models.entities.BloqueHorario;
import com.example.karma.agenda.models.requests.BloqueHorarioLoteRequest;
import com.example.karma.agenda.models.requests.BloqueHorarioRequest;
import com.example.karma.agenda.models.requests.BloqueUpdateRequest;
import com.example.karma.agenda.services.AgendaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bloques")
@RequiredArgsConstructor
public class AgendaController {

    private final AgendaService agendaService;

    @GetMapping("/especialista/{id}")
    public ResponseEntity<List<BloqueHorario>> getBloquesLibres(@PathVariable Long id) {
        return ResponseEntity.ok(agendaService.getBloquesLibresByEspecialista(id));
    }

    @GetMapping("/especialistas-disponibles")
    public ResponseEntity<List<Long>> getEspecialistasDisponibles(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @RequestParam(required = false) String horario
    ) {
        return ResponseEntity.ok(agendaService.getEspecialistasDisponibles(fecha, horario));
    }

    @GetMapping("/mis-bloques")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<List<BloqueHorario>> getMisBloques(Authentication authentication) {
        return ResponseEntity.ok(agendaService.getMisBloques(authentication));
    }

    @PostMapping("/")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<BloqueHorario> createBloque(
            Authentication authentication,
            @Valid @RequestBody BloqueHorarioRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(agendaService.createBloque(authentication, request));
    }

    @PostMapping("/lote")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<List<BloqueHorario>> createBloqueLote(
            Authentication authentication,
            @Valid @RequestBody BloqueHorarioLoteRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(agendaService.createBloqueLote(authentication, request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<BloqueHorario> updateBloque(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody BloqueUpdateRequest request
    ) {
        return ResponseEntity.ok(agendaService.updateBloque(authentication, id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<Void> deleteBloque(Authentication authentication, @PathVariable Long id) {
        agendaService.deleteBloque(authentication, id);
        return ResponseEntity.noContent().build();
    }
}
