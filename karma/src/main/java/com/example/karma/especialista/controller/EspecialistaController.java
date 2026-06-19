package com.example.karma.especialista.controller;

import com.example.karma.especialista.foto.EspecialistaFoto;
import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.models.entities.EspecialistaServicio;
import com.example.karma.especialista.models.entities.RedSocial;
import com.example.karma.especialista.models.requests.EspecialistaServicioRequest;
import com.example.karma.especialista.models.requests.EspecialistaTarifaRequest;
import com.example.karma.especialista.models.requests.EspecialistaUpdateRequest;
import com.example.karma.especialista.models.requests.RedSocialRequest;
import com.example.karma.especialista.services.EspecialistaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/especialistas")
@RequiredArgsConstructor
public class EspecialistaController {

    private final EspecialistaService especialistaService;

    @GetMapping("/")
    public ResponseEntity<List<Especialista>> getAllActivos() {
        return ResponseEntity.ok(especialistaService.getAllActivos());
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Especialista>> getAllAdmin() {
        return ResponseEntity.ok(especialistaService.getAll());
    }

    @GetMapping("/mi-perfil")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<Especialista> getMiPerfil(Authentication authentication) {
        return ResponseEntity.ok(especialistaService.getMiPerfil(authentication));
    }

    @PutMapping("/mi-perfil")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<Especialista> updateMiPerfil(
            Authentication authentication,
            @RequestBody EspecialistaUpdateRequest request
    ) {
        return ResponseEntity.ok(especialistaService.updateMiPerfil(authentication, request));
    }

    @PostMapping("/solicitar-cambio")
    @PreAuthorize("hasRole('ESPECIALISTA')")
    public ResponseEntity<Void> solicitarCambio(
            Authentication authentication,
            @RequestParam String tipo,
            @RequestBody String detalle
    ) {
        especialistaService.solicitarCambioAdmin(authentication, tipo, detalle);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Especialista> getById(@PathVariable Long id) {
        return ResponseEntity.ok(especialistaService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<Especialista> updatePerfil(
            @PathVariable Long id,
            @RequestBody EspecialistaUpdateRequest request
    ) {
        return ResponseEntity.ok(especialistaService.updatePerfil(id, request));
    }

    @PutMapping("/{id}/tarifa")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<Especialista> updateTarifa(
            @PathVariable Long id,
            @RequestBody EspecialistaTarifaRequest request
    ) {
        return ResponseEntity.ok(especialistaService.updateTarifa(id, request));
    }

    @PostMapping("/{id}/servicios")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<EspecialistaServicio> addServicio(
            @PathVariable Long id,
            @Valid @RequestBody EspecialistaServicioRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(especialistaService.addServicio(id, request));
    }

    @PutMapping("/{id}/servicios-bulk")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Especialista> setServiciosBulk(
            @PathVariable Long id,
            @RequestBody java.util.List<Long> servicioIds
    ) {
        return ResponseEntity.ok(especialistaService.setServiciosBulk(id, servicioIds));
    }

    @DeleteMapping("/{id}/servicios/{esId}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<Void> removeServicio(@PathVariable Long id, @PathVariable Long esId) {
        especialistaService.removeServicio(id, esId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/redes")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<RedSocial> addRedSocial(
            @PathVariable Long id,
            @Valid @RequestBody RedSocialRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(especialistaService.addRedSocial(id, request));
    }

    @DeleteMapping("/redes/{redId}")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<Void> removeRedSocial(@PathVariable Long redId) {
        especialistaService.removeRedSocial(redId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/foto")
    @PreAuthorize("hasAnyRole('ADMIN','ESPECIALISTA')")
    public ResponseEntity<Especialista> uploadFoto(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(especialistaService.uploadFoto(id, file));
    }

    @GetMapping("/{id}/foto")
    public ResponseEntity<byte[]> getFoto(@PathVariable Long id) {
        EspecialistaFoto foto = especialistaService.getFoto(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(foto.getContentType()))
                .body(foto.getDatos());
    }
}
