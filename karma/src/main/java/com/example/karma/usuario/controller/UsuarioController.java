package com.example.karma.usuario.controller;

import com.example.karma.paciente.foto.PacienteFoto;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.models.requests.AdminUsuarioUpdateRequest;
import com.example.karma.usuario.models.requests.ContactoEmergenciaRequest;
import com.example.karma.usuario.models.requests.UsuarioUpdateRequest;
import com.example.karma.usuario.services.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    @GetMapping("/me")
    public ResponseEntity<Usuario> getMe(Authentication authentication) {
        return ResponseEntity.ok(usuarioService.getUsuarioActual(authentication));
    }

    @PutMapping("/me")
    public ResponseEntity<Usuario> updateMe(
            Authentication authentication,
            @Valid @RequestBody UsuarioUpdateRequest request
    ) {
        return ResponseEntity.ok(usuarioService.updateUsuarioActual(authentication, request));
    }

    @PutMapping("/me/contacto-emergencia")
    public ResponseEntity<Usuario> updateContactoEmergencia(
            Authentication authentication,
            @Valid @RequestBody ContactoEmergenciaRequest request
    ) {
        return ResponseEntity.ok(usuarioService.updateContactoEmergencia(authentication, request));
    }

    @GetMapping("/")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Usuario>> getAllUsuarios() {
        return ResponseEntity.ok(usuarioService.getAllUsuarios());
    }

    @GetMapping("/{rut}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Usuario> getUsuarioByRut(@PathVariable String rut) {
        return ResponseEntity.ok(usuarioService.getUsuarioByRut(rut));
    }

    @PutMapping("/{rut}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Usuario> updateUsuarioByAdmin(
            @PathVariable String rut,
            @Valid @RequestBody AdminUsuarioUpdateRequest request
    ) {
        return ResponseEntity.ok(usuarioService.updateUsuarioByAdmin(rut, request));
    }

    @DeleteMapping("/{rut}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUsuario(@PathVariable String rut) {
        usuarioService.deleteUsuario(rut);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{rut}/toggle-estado")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Usuario> toggleEstadoCuenta(@PathVariable String rut) {
        return ResponseEntity.ok(usuarioService.toggleEstadoCuenta(rut));
    }

    @PutMapping("/{rut}/reset-password")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> resetPassword(
            @PathVariable String rut,
            @RequestBody java.util.Map<String, String> body
    ) {
        usuarioService.resetPassword(rut, body.get("password"));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{rut}/foto")
    @PreAuthorize("hasAnyRole('ADMIN','PACIENTE')")
    public ResponseEntity<Usuario> uploadFotoPaciente(
            @PathVariable String rut,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(usuarioService.uploadFotoPaciente(rut, file));
    }

    @GetMapping("/{rut}/foto")
    public ResponseEntity<byte[]> getFotoPaciente(@PathVariable String rut) {
        PacienteFoto foto = usuarioService.getFotoPaciente(rut);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(foto.getContentType()))
                .body(foto.getDatos());
    }
}
