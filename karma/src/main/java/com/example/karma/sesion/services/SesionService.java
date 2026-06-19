package com.example.karma.sesion.services;

import com.example.karma.sesion.models.entities.Sesion;
import com.example.karma.sesion.models.requests.CambiarEspecialistaRequest;
import com.example.karma.sesion.models.requests.SesionRequest;
import com.example.karma.sesion.models.requests.SesionUpdateRequest;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface SesionService {

    Sesion agendar(Authentication authentication, SesionRequest request);

    List<Sesion> getMisSesiones(Authentication authentication);

    List<Sesion> getMisPacientes(Authentication authentication);

    Sesion updateSesion(Long id, SesionUpdateRequest request);

    Sesion cancelarSesion(Authentication authentication, Long id);

    List<Sesion> getAllSesiones();

    Sesion cambiarEspecialista(Long sesionId, CambiarEspecialistaRequest request);
}
