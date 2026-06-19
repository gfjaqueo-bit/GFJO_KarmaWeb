package com.example.karma.usuario.services;

import com.example.karma.exception.BadRequestException;
import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.paciente.foto.PacienteFoto;
import com.example.karma.paciente.foto.PacienteFotoRepository;
import com.example.karma.usuario.models.entities.ContactoEmergencia;
import com.example.karma.usuario.models.entities.EstadoCivil;
import com.example.karma.usuario.models.entities.Genero;
import com.example.karma.usuario.models.entities.Rol;
import com.example.karma.usuario.models.entities.SexoBiologico;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.models.requests.AdminUsuarioUpdateRequest;
import com.example.karma.usuario.models.requests.ContactoEmergenciaRequest;
import com.example.karma.usuario.models.requests.UsuarioUpdateRequest;
import com.example.karma.usuario.repositories.EstadoCivilRepository;
import com.example.karma.usuario.repositories.GeneroRepository;
import com.example.karma.usuario.repositories.RolRepository;
import com.example.karma.usuario.repositories.SexoBiologicoRepository;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioServiceImpl implements UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final EstadoCivilRepository estadoCivilRepository;
    private final SexoBiologicoRepository sexoBiologicoRepository;
    private final GeneroRepository generoRepository;
    private final PacienteFotoRepository pacienteFotoRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${karma.app.base-url:http://localhost:5050}")
    private String appBaseUrl;

    @Override
    public Usuario getUsuarioActual(Authentication authentication) {
        String email = authentication.getName();
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con email: " + email));
    }

    @Override
    @Transactional
    public Usuario updateUsuarioActual(Authentication authentication, UsuarioUpdateRequest request) {
        Usuario usuario = getUsuarioActual(authentication);

        if (request.getPriNombreUsuario() != null) usuario.setPriNombreUsuario(request.getPriNombreUsuario());
        if (request.getSegNombreUsuario() != null) usuario.setSegNombreUsuario(request.getSegNombreUsuario());
        if (request.getPriApellidoUsuario() != null) usuario.setPriApellidoUsuario(request.getPriApellidoUsuario());
        if (request.getSegApellidoUsuario() != null) usuario.setSegApellidoUsuario(request.getSegApellidoUsuario());
        if (request.getFechaNacimiento() != null) usuario.setFechaNacimiento(request.getFechaNacimiento());
        if (request.getFotoUrl() != null) usuario.setFotoUrl(request.getFotoUrl());
        if (request.getTelefono() != null) usuario.setTelefono(
                request.getTelefono().isBlank() ? null : request.getTelefono()
        );

        if (request.getEstadoCivilId() != null) {
            EstadoCivil ec = estadoCivilRepository.findById(request.getEstadoCivilId())
                    .orElseThrow(() -> new ResourceNotFoundException("EstadoCivil", request.getEstadoCivilId()));
            usuario.setEstadoCivil(ec);
        }
        if (request.getSexoBiologicoId() != null) {
            SexoBiologico sb = sexoBiologicoRepository.findById(request.getSexoBiologicoId())
                    .orElseThrow(() -> new ResourceNotFoundException("SexoBiologico", request.getSexoBiologicoId()));
            usuario.setSexoBiologico(sb);
        }
        if (request.getGeneroId() != null) {
            Genero g = generoRepository.findById(request.getGeneroId())
                    .orElseThrow(() -> new ResourceNotFoundException("Genero", request.getGeneroId()));
            usuario.setGenero(g);
        }

        return usuarioRepository.save(usuario);
    }

    @Override
    @Transactional
    public Usuario updateContactoEmergencia(Authentication authentication, ContactoEmergenciaRequest request) {
        Usuario usuario = getUsuarioActual(authentication);

        ContactoEmergencia contacto = usuario.getContactoEmergencia();
        if (contacto == null) {
            contacto = new ContactoEmergencia();
            contacto.setUsuario(usuario);
        }

        contacto.setNombre(request.getNombre());
        contacto.setApellido(request.getApellido());
        contacto.setTelefono(request.getTelefono());
        contacto.setRelacion(request.getRelacion());
        contacto.setEmail(request.getEmail());

        usuario.setContactoEmergencia(contacto);
        return usuarioRepository.save(usuario);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Usuario> getAllUsuarios() {
        return usuarioRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Usuario getUsuarioByRut(String rut) {
        return usuarioRepository.findById(rut)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", rut));
    }

    @Override
    @Transactional
    public Usuario updateUsuarioByAdmin(String rut, AdminUsuarioUpdateRequest request) {
        Usuario usuario = getUsuarioByRut(rut);

        if (!usuario.getEmail().equals(request.getEmail()) &&
                usuarioRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Ya existe un usuario con el email: " + request.getEmail());
        }

        Rol rol = rolRepository.findById(request.getRolId())
                .orElseThrow(() -> new ResourceNotFoundException("Rol", request.getRolId()));

        usuario.setPriNombreUsuario(request.getPriNombreUsuario());
        usuario.setSegNombreUsuario(request.getSegNombreUsuario());
        usuario.setPriApellidoUsuario(request.getPriApellidoUsuario());
        usuario.setSegApellidoUsuario(request.getSegApellidoUsuario());
        usuario.setEmail(request.getEmail());
        usuario.setFechaNacimiento(request.getFechaNacimiento());
        if (request.getFotoUrl() != null) usuario.setFotoUrl(request.getFotoUrl());
        usuario.setRol(rol);
        usuario.setActivo(request.getActivo());

        if (request.getEstadoCivilId() != null) {
            EstadoCivil ec = estadoCivilRepository.findById(request.getEstadoCivilId())
                    .orElseThrow(() -> new ResourceNotFoundException("EstadoCivil", request.getEstadoCivilId()));
            usuario.setEstadoCivil(ec);
        }
        if (request.getSexoBiologicoId() != null) {
            SexoBiologico sb = sexoBiologicoRepository.findById(request.getSexoBiologicoId())
                    .orElseThrow(() -> new ResourceNotFoundException("SexoBiologico", request.getSexoBiologicoId()));
            usuario.setSexoBiologico(sb);
        }
        if (request.getGeneroId() != null) {
            Genero g = generoRepository.findById(request.getGeneroId())
                    .orElseThrow(() -> new ResourceNotFoundException("Genero", request.getGeneroId()));
            usuario.setGenero(g);
        }
        if (request.getTelefono() != null) usuario.setTelefono(
                request.getTelefono().isBlank() ? null : request.getTelefono()
        );

        return usuarioRepository.save(usuario);
    }

    @Override
    @Transactional
    public void deleteUsuario(String rut) {
        Usuario usuario = getUsuarioByRut(rut);
        usuarioRepository.delete(usuario);
    }

    @Override
    @Transactional
    public Usuario toggleEstadoCuenta(String rut) {
        Usuario usuario = getUsuarioByRut(rut);
        usuario.setActivo(!usuario.getActivo());
        return usuarioRepository.save(usuario);
    }

    @Override
    @Transactional
    public void resetPassword(String rut, String newPassword) {
        if (newPassword == null || newPassword.isBlank()) {
            throw new BadRequestException("La contraseña no puede estar vacía");
        }
        if (newPassword.length() < 6) {
            throw new BadRequestException("La contraseña debe tener al menos 6 caracteres");
        }
        Usuario usuario = getUsuarioByRut(rut);
        usuario.setPassword(passwordEncoder.encode(newPassword));
        usuarioRepository.save(usuario);
    }

    @Override
    @Transactional
    public Usuario uploadFotoPaciente(String rut, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("El archivo de foto no puede estar vacío");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Solo se permiten archivos de imagen");
        }
        byte[] datos;
        try {
            datos = file.getBytes();
        } catch (IOException e) {
            throw new BadRequestException("Error al leer el archivo de imagen");
        }

        PacienteFoto foto = pacienteFotoRepository.findByUsuarioRut(rut)
                .orElse(PacienteFoto.builder().usuarioRut(rut).build());
        foto.setDatos(datos);
        foto.setContentType(contentType);
        foto.setDescripcion(file.getOriginalFilename());
        foto.setFechaCarga(LocalDateTime.now());
        pacienteFotoRepository.save(foto);

        Usuario usuario = getUsuarioByRut(rut);
        usuario.setFotoUrl(appBaseUrl + "/api/usuarios/" + rut + "/foto");
        return usuarioRepository.save(usuario);
    }

    @Override
    public PacienteFoto getFotoPaciente(String rut) {
        return pacienteFotoRepository.findByUsuarioRut(rut)
                .orElseThrow(() -> new ResourceNotFoundException("Foto del paciente con RUT", rut));
    }
}
