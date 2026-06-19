package com.example.karma.servicio.controller;

import com.example.karma.servicio.models.entities.Servicio;
import com.example.karma.servicio.models.requests.ServicioRequest;
import com.example.karma.servicio.services.ServicioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/servicios")
@RequiredArgsConstructor
public class ServicioController {

    private final ServicioService servicioService;

    @GetMapping
    public ResponseEntity<List<Servicio>> getAllActivos() {
        return ResponseEntity.ok(servicioService.getAllActivos());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Servicio>> getAll() {
        return ResponseEntity.ok(servicioService.getAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Servicio> createServicio(@Valid @RequestBody ServicioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicioService.createServicio(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Servicio> updateServicio(
            @PathVariable Long id,
            @Valid @RequestBody ServicioRequest request
    ) {
        return ResponseEntity.ok(servicioService.updateServicio(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteServicio(@PathVariable Long id) {
        servicioService.deleteServicio(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/activar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Servicio> activarServicio(@PathVariable Long id) {
        return ResponseEntity.ok(servicioService.activarServicio(id));
    }
}
