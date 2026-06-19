package com.example.karma.servicio.services;

import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.servicio.models.entities.Servicio;
import com.example.karma.servicio.models.requests.ServicioRequest;
import com.example.karma.servicio.repositories.ServicioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServicioServiceImpl implements ServicioService {

    private final ServicioRepository servicioRepository;

    @Override
    public List<Servicio> getAllActivos() {
        return servicioRepository.findAllByActivoTrue();
    }

    @Override
    public List<Servicio> getAll() {
        return servicioRepository.findAll();
    }

    @Override
    public Servicio getById(Long id) {
        return servicioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio", id));
    }

    @Override
    @Transactional
    public Servicio createServicio(ServicioRequest request) {
        return servicioRepository.save(Servicio.builder()
                .nombre(request.getNombre())
                .descripcion(request.getDescripcion())
                .activo(true)
                .build());
    }

    @Override
    @Transactional
    public Servicio updateServicio(Long id, ServicioRequest request) {
        Servicio servicio = getById(id);
        servicio.setNombre(request.getNombre());
        servicio.setDescripcion(request.getDescripcion());
        return servicioRepository.save(servicio);
    }

    @Override
    @Transactional
    public void deleteServicio(Long id) {
        Servicio servicio = getById(id);
        servicio.setActivo(false);
        servicioRepository.save(servicio);
    }

    @Override
    @Transactional
    public Servicio activarServicio(Long id) {
        Servicio servicio = getById(id);
        servicio.setActivo(true);
        return servicioRepository.save(servicio);
    }
}
