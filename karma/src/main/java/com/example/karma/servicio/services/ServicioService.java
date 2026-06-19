package com.example.karma.servicio.services;

import com.example.karma.servicio.models.entities.Servicio;
import com.example.karma.servicio.models.requests.ServicioRequest;

import java.util.List;

public interface ServicioService {

    List<Servicio> getAllActivos();

    List<Servicio> getAll();

    Servicio getById(Long id);

    Servicio createServicio(ServicioRequest request);

    Servicio updateServicio(Long id, ServicioRequest request);

    void deleteServicio(Long id);

    Servicio activarServicio(Long id);
}
