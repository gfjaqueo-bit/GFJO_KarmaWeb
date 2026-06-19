package com.example.karma.ubicacion.repositories;

import com.example.karma.ubicacion.models.entities.Direccion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DireccionRepository extends JpaRepository<Direccion, Long> {

    List<Direccion> findByUsuarioRut(String rut);

    Optional<Direccion> findByUsuarioRutAndEsPrincipalTrue(String rut);
}
