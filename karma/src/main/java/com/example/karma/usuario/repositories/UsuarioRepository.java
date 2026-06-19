package com.example.karma.usuario.repositories;

import com.example.karma.usuario.models.entities.Rol;
import com.example.karma.usuario.models.entities.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, String> {

    Optional<Usuario> findByEmail(String email);

    List<Usuario> findAllByRol(Rol rol);

    boolean existsByEmail(String email);

    boolean existsByRut(String rut);
}
