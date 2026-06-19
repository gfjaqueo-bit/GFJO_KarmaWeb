package com.example.karma.ubicacion.controllers;

import com.example.karma.ubicacion.models.entities.*;
import com.example.karma.ubicacion.services.UbicacionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ubicacion")
@RequiredArgsConstructor
public class UbicacionController {

    private final UbicacionService ubicacionService;

    @GetMapping("/paises")
    public ResponseEntity<List<Pais>> getAllPaises() {
        return ResponseEntity.ok(ubicacionService.getAllPaises());
    }

    @GetMapping("/paises/{idPais}/regiones")
    public ResponseEntity<List<Region>> getRegiones(@PathVariable Long idPais) {
        return ResponseEntity.ok(ubicacionService.getRegionesByPais(idPais));
    }

    @GetMapping("/regiones/{idRegion}/ciudades")
    public ResponseEntity<List<Ciudad>> getCiudades(@PathVariable Long idRegion) {
        return ResponseEntity.ok(ubicacionService.getCiudadesByRegion(idRegion));
    }

    @GetMapping("/ciudades/{idCiudad}/comunas")
    public ResponseEntity<List<Comuna>> getComunas(@PathVariable Long idCiudad) {
        return ResponseEntity.ok(ubicacionService.getComunasByCiudad(idCiudad));
    }

    @GetMapping("/usuarios/{rut}/direcciones")
    @PreAuthorize("hasAnyRole('PACIENTE','ESPECIALISTA','ADMIN')")
    public ResponseEntity<List<Direccion>> getDirecciones(@PathVariable String rut) {
        return ResponseEntity.ok(ubicacionService.getDireccionesByUsuario(rut));
    }

    @PostMapping("/usuarios/{rut}/direcciones")
    @PreAuthorize("hasAnyRole('PACIENTE','ESPECIALISTA','ADMIN')")
    public ResponseEntity<Direccion> createDireccion(
            @PathVariable String rut,
            @RequestBody Direccion direccion
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ubicacionService.createDireccion(rut, direccion));
    }

    @DeleteMapping("/direcciones/{id}")
    @PreAuthorize("hasAnyRole('PACIENTE','ESPECIALISTA','ADMIN')")
    public ResponseEntity<Void> deleteDireccion(@PathVariable Long id) {
        ubicacionService.deleteDireccion(id);
        return ResponseEntity.noContent().build();
    }
}
