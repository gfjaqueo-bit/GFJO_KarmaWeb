package com.example.karma.ubicacion.services;

import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.ubicacion.models.entities.*;
import com.example.karma.ubicacion.repositories.*;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UbicacionServiceImpl implements UbicacionService {

    private final PaisRepository paisRepository;
    private final RegionRepository regionRepository;
    private final CiudadRepository ciudadRepository;
    private final ComunaRepository comunaRepository;
    private final DireccionRepository direccionRepository;
    private final UsuarioRepository usuarioRepository;

    @Override
    public List<Pais> getAllPaises() {
        return paisRepository.findAll();
    }

    @Override
    public List<Region> getRegionesByPais(Long idPais) {
        return regionRepository.findByPaisIdPais(idPais);
    }

    @Override
    public List<Ciudad> getCiudadesByRegion(Long idRegion) {
        return ciudadRepository.findByRegionIdRegion(idRegion);
    }

    @Override
    public List<Comuna> getComunasByCiudad(Long idCiudad) {
        return comunaRepository.findByCiudadIdCiudad(idCiudad);
    }

    @Override
    public List<Direccion> getDireccionesByUsuario(String rut) {
        return direccionRepository.findByUsuarioRut(rut);
    }

    @Override
    @Transactional
    public Direccion createDireccion(String rut, Direccion direccion) {
        Usuario usuario = usuarioRepository.findById(rut)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", rut));
        direccion.setUsuario(usuario);
        return direccionRepository.save(direccion);
    }

    @Override
    @Transactional
    public void deleteDireccion(Long idDireccion) {
        Direccion direccion = direccionRepository.findById(idDireccion)
                .orElseThrow(() -> new ResourceNotFoundException("Direccion", idDireccion));
        direccionRepository.delete(direccion);
    }
}
