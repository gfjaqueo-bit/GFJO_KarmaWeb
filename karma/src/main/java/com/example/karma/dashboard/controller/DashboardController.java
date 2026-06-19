package com.example.karma.dashboard.controller;

import com.example.karma.dashboard.models.*;
import com.example.karma.dashboard.services.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/especialista/estadisticas")
    @PreAuthorize("hasAnyRole('ESPECIALISTA','ADMIN')")
    public ResponseEntity<DashboardEspecialistaResponse> getEstadisticasEspecialista(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int anio) {
        return ResponseEntity.ok(dashboardService.getEstadisticasEspecialista(authentication, anio));
    }

    @GetMapping("/admin/estadisticas")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardAdminResponse> getEstadisticasAdmin() {
        return ResponseEntity.ok(dashboardService.getEstadisticasAdmin());
    }

    @GetMapping("/admin/ingresos")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminIngresosResponse> getIngresosAdmin(
            @RequestParam(defaultValue = "0") int anio) {
        return ResponseEntity.ok(dashboardService.getIngresosAdmin(anio));
    }

    @GetMapping("/admin/sesiones")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminSesionesResponse> getSesionesAdmin(
            @RequestParam(defaultValue = "0") int anio) {
        return ResponseEntity.ok(dashboardService.getSesionesAdmin(anio));
    }

    @GetMapping("/admin/especialistas-ranking")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminTopEspecialistasResponse> getTopEspecialistasAdmin(
            @RequestParam(defaultValue = "0") int anio) {
        return ResponseEntity.ok(dashboardService.getTopEspecialistasAdmin(anio));
    }

    @GetMapping("/admin/servicios")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminServiciosResponse> getServiciosAdmin(
            @RequestParam(defaultValue = "0") int anio) {
        return ResponseEntity.ok(dashboardService.getServiciosAdmin(anio));
    }
}
