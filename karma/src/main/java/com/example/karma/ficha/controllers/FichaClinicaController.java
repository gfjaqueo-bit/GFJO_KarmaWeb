package com.example.karma.ficha.controllers;

import com.example.karma.ficha.models.entities.*;
import com.example.karma.ficha.models.requests.EvaluacionRiesgoRequest;
import com.example.karma.ficha.models.requests.FichaClinicaRequest;
import com.example.karma.ficha.models.requests.NotaSesionRequest;
import com.example.karma.ficha.services.FichaClinicaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fichas")
@RequiredArgsConstructor
public class FichaClinicaController {

    private final FichaClinicaService fichaClinicaService;

    @PostMapping("/")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<FichaClinica> crear(@Valid @RequestBody FichaClinicaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fichaClinicaService.crear(request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<FichaClinica> getById(@PathVariable Long id) {
        return ResponseEntity.ok(fichaClinicaService.getById(id));
    }

    @GetMapping("/paciente/{rut}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<FichaClinica> getByPaciente(@PathVariable String rut) {
        return ResponseEntity.ok(fichaClinicaService.getByPacienteRut(rut));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<FichaClinica> update(
            @PathVariable Long id,
            @RequestBody FichaClinicaRequest request
    ) {
        return ResponseEntity.ok(fichaClinicaService.update(id, request));
    }

    @GetMapping("/especialista/{id}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<List<FichaClinica>> getByEspecialista(@PathVariable Long id) {
        return ResponseEntity.ok(fichaClinicaService.getByEspecialista(id));
    }

    @PostMapping("/{id}/notas")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<NotaSesion> agregarNota(
            @PathVariable Long id,
            @RequestBody NotaSesionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fichaClinicaService.agregarNota(id, request));
    }

    @GetMapping("/{id}/notas")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<List<NotaSesion>> getNotas(@PathVariable Long id) {
        return ResponseEntity.ok(fichaClinicaService.getNotasByFicha(id));
    }

    @PostMapping("/{id}/evaluaciones")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<EvaluacionRiesgo> agregarEvaluacion(
            @PathVariable Long id,
            @RequestBody EvaluacionRiesgoRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fichaClinicaService.agregarEvaluacion(id, request));
    }

    @GetMapping("/{id}/evaluaciones")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<List<EvaluacionRiesgo>> getEvaluaciones(@PathVariable Long id) {
        return ResponseEntity.ok(fichaClinicaService.getEvaluacionesByFicha(id));
    }

    @GetMapping("/{id}/historial")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<List<HistorialAtencionPsicologica>> getHistorial(@PathVariable Long id) {
        return ResponseEntity.ok(fichaClinicaService.getHistorialByFicha(id));
    }
}
