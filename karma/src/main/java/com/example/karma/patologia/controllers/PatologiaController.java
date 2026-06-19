package com.example.karma.patologia.controllers;

import com.example.karma.patologia.models.entities.PacientePatologia;
import com.example.karma.patologia.models.entities.Patologia;
import com.example.karma.patologia.models.requests.AsignarPatologiaRequest;
import com.example.karma.patologia.services.PatologiaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patologias")
@RequiredArgsConstructor
public class PatologiaController {

    private final PatologiaService patologiaService;

    @GetMapping("/")
    public ResponseEntity<List<Patologia>> getAllActivas() {
        return ResponseEntity.ok(patologiaService.getAllActivas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Patologia> getById(@PathVariable Long id) {
        return ResponseEntity.ok(patologiaService.getById(id));
    }

    @PostMapping("/")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Patologia> create(@RequestBody Patologia patologia) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patologiaService.create(patologia));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Patologia> update(@PathVariable Long id, @RequestBody Patologia patologia) {
        return ResponseEntity.ok(patologiaService.update(id, patologia));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        patologiaService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/pacientes/{rut}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<List<PacientePatologia>> getByPaciente(@PathVariable String rut) {
        return ResponseEntity.ok(patologiaService.getPatologiasByPaciente(rut));
    }

    @PostMapping("/pacientes/{rut}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<PacientePatologia> asignar(
            @PathVariable String rut,
            @Valid @RequestBody AsignarPatologiaRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                patologiaService.asignarPatologia(rut, request.getIdPatologia(), request.getFechaDiagnostico(), request.getObservaciones())
        );
    }

    @DeleteMapping("/pacientes/{rut}/{idPatologia}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<Void> remover(@PathVariable String rut, @PathVariable Long idPatologia) {
        patologiaService.removerPatologia(rut, idPatologia);
        return ResponseEntity.noContent().build();
    }
}
