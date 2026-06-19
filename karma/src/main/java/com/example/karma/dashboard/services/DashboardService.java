package com.example.karma.dashboard.services;

import com.example.karma.dashboard.models.*;
import org.springframework.security.core.Authentication;

public interface DashboardService {

    DashboardEspecialistaResponse getEstadisticasEspecialista(Authentication authentication, int anio);

    DashboardAdminResponse getEstadisticasAdmin();

    AdminIngresosResponse getIngresosAdmin(int anio);

    AdminSesionesResponse getSesionesAdmin(int anio);

    AdminTopEspecialistasResponse getTopEspecialistasAdmin(int anio);

    AdminServiciosResponse getServiciosAdmin(int anio);
}
