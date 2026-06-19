package com.example.karma.ubicacion.services;

import com.example.karma.ubicacion.models.entities.*;

import java.util.List;

public interface UbicacionService {

    List<Pais> getAllPaises();

    List<Region> getRegionesByPais(Long idPais);

    List<Ciudad> getCiudadesByRegion(Long idRegion);

    List<Comuna> getComunasByCiudad(Long idCiudad);

    List<Direccion> getDireccionesByUsuario(String rut);

    Direccion createDireccion(String rut, Direccion direccion);

    void deleteDireccion(Long idDireccion);
}
