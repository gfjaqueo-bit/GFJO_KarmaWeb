package com.example.karma.sesion.controller;

import com.example.karma.sesion.models.entities.Sesion;
import com.example.karma.sesion.models.requests.CambiarEspecialistaRequest;
import com.example.karma.sesion.models.requests.SesionRequest;
import com.example.karma.sesion.models.requests.SesionUpdateRequest;
import com.example.karma.sesion.services.SesionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sesiones")
@RequiredArgsConstructor
public class SesionController {

    private final SesionService sesionService;

    @PostMapping("/")
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<Sesion> agendar(
            Authentication authentication,
            @Valid @RequestBody SesionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sesionService.agendar(authentication, request));
    }

    @GetMapping("/mis-sesiones")
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<List<Sesion>> getMisSesiones(Authentication authentication) {
        return ResponseEntity.ok(sesionService.getMisSesiones(authentication));
    }

    @GetMapping("/mis-pacientes")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<List<Sesion>> getMisPacientes(Authentication authentication) {
        return ResponseEntity.ok(sesionService.getMisPacientes(authentication));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<Sesion> updateSesion(
            @PathVariable Long id,
            @Valid @RequestBody SesionUpdateRequest request
    ) {
        return ResponseEntity.ok(sesionService.updateSesion(id, request));
    }

    @PutMapping("/{id}/cancelar")
    public ResponseEntity<Sesion> cancelarSesion(Authentication authentication, @PathVariable Long id) {
        return ResponseEntity.ok(sesionService.cancelarSesion(authentication, id));
    }

    @GetMapping("/")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Sesion>> getAllSesiones() {
        return ResponseEntity.ok(sesionService.getAllSesiones());
    }

    @PutMapping("/{id}/cambiar-especialista")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Sesion> cambiarEspecialista(
            @PathVariable Long id,
            @Valid @RequestBody CambiarEspecialistaRequest request
    ) {
        return ResponseEntity.ok(sesionService.cambiarEspecialista(id, request));
    }
}
