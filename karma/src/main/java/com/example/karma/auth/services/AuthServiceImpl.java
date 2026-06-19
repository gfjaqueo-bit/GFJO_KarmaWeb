package com.example.karma.auth.services;

import com.example.karma.auth.models.requests.LoginRequest;
import com.example.karma.auth.models.requests.RegisterEspecialistaRequest;
import com.example.karma.auth.models.requests.RegisterRequest;
import com.example.karma.auth.models.responses.AuthResponse;
import com.example.karma.config.JwtConfig;
import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.models.requests.EspecialistaTarifaRequest;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.exception.BadRequestException;
import com.example.karma.usuario.models.entities.EstadoCivil;
import com.example.karma.usuario.models.entities.Genero;
import com.example.karma.usuario.models.entities.Rol;
import com.example.karma.usuario.models.entities.SexoBiologico;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.EstadoCivilRepository;
import com.example.karma.usuario.repositories.GeneroRepository;
import com.example.karma.usuario.repositories.RolRepository;
import com.example.karma.usuario.repositories.SexoBiologicoRepository;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UsuarioRepository usuarioRepository;
    private final EspecialistaRepository especialistaRepository;
    private final RolRepository rolRepository;
    private final EstadoCivilRepository estadoCivilRepository;
    private final SexoBiologicoRepository sexoBiologicoRepository;
    private final GeneroRepository generoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtConfig jwtConfig;
    private final AuthenticationManager authenticationManager;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Ya existe un usuario registrado con el email: " + request.getEmail());
        }
        if (usuarioRepository.existsByRut(request.getRut())) {
            throw new BadRequestException("Ya existe un usuario registrado con el RUT: " + request.getRut());
        }

        Rol rol = rolRepository.findByNombre("PACIENTE")
                .orElseThrow(() -> new BadRequestException("Rol PACIENTE no encontrado en la base de datos"));

        EstadoCivil estadoCivil = request.getEstadoCivilId() != null
                ? estadoCivilRepository.findById(request.getEstadoCivilId()).orElse(null)
                : null;
        SexoBiologico sexoBiologico = request.getSexoBiologicoId() != null
                ? sexoBiologicoRepository.findById(request.getSexoBiologicoId()).orElse(null)
                : null;
        Genero genero = request.getGeneroId() != null
                ? generoRepository.findById(request.getGeneroId()).orElse(null)
                : null;

        Usuario usuario = Usuario.builder()
                .rut(request.getRut())
                .priNombreUsuario(request.getPriNombreUsuario())
                .segNombreUsuario(request.getSegNombreUsuario())
                .priApellidoUsuario(request.getPriApellidoUsuario())
                .segApellidoUsuario(request.getSegApellidoUsuario())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fechaNacimiento(request.getFechaNacimiento())
                .telefono(request.getTelefono())
                .estadoCivil(estadoCivil)
                .sexoBiologico(sexoBiologico)
                .genero(genero)
                .rol(rol)
                .build();

        usuario = usuarioRepository.save(usuario);
        String token = jwtConfig.generateToken(usuario, usuario.getRut(), usuario.getRol().getNombre());

        return AuthResponse.builder()
                .token(token)
                .userRut(usuario.getRut())
                .nombre(usuario.getPriNombreUsuario() + " " + usuario.getPriApellidoUsuario())
                .email(usuario.getEmail())
                .rol(usuario.getRol().getNombre())
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Credenciales incorrectas"));

        String token = jwtConfig.generateToken(usuario, usuario.getRut(), usuario.getRol().getNombre());

        return AuthResponse.builder()
                .token(token)
                .userRut(usuario.getRut())
                .nombre(usuario.getPriNombreUsuario() + " " + usuario.getPriApellidoUsuario())
                .email(usuario.getEmail())
                .rol(usuario.getRol().getNombre())
                .build();
    }

    @Override
    @Transactional
    public AuthResponse registerEspecialista(RegisterEspecialistaRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Ya existe un usuario registrado con el email: " + request.getEmail());
        }
        if (usuarioRepository.existsByRut(request.getRut())) {
            throw new BadRequestException("Ya existe un usuario registrado con el RUT: " + request.getRut());
        }

        Rol rol = rolRepository.findByNombre("ESPECIALISTA")
                .orElseThrow(() -> new BadRequestException("Rol ESPECIALISTA no encontrado en la base de datos"));

        Usuario usuario = Usuario.builder()
                .rut(request.getRut())
                .priNombreUsuario(request.getPriNombreUsuario())
                .segNombreUsuario(request.getSegNombreUsuario())
                .priApellidoUsuario(request.getPriApellidoUsuario())
                .segApellidoUsuario(request.getSegApellidoUsuario())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fechaNacimiento(request.getFechaNacimiento())
                .telefono(request.getTelefono())
                .rol(rol)
                .build();

        usuario = usuarioRepository.save(usuario);

        EspecialistaTarifaRequest tarifa = request.getTarifa();
        if (tarifa.getValorTerapiaIndividualFonasa() == null
                && tarifa.getValorTerapiaIndividualIsapre() == null
                && tarifa.getValorTerapiaFamiliarFonasa() == null
                && tarifa.getValorTerapiaFamiliarIsapre() == null) {
            throw new BadRequestException("Debe especificar al menos un valor de tarifa");
        }

        Especialista especialista = Especialista.builder()
                .titulo(request.getTitulo())
                .descripcionCorta(request.getDescripcionCorta())
                .descripcionLarga(request.getDescripcionLarga())
                .aniosExperiencia(request.getAniosExperiencia())
                .fotoUrl("https://ui-avatars.com/api/?name=" + request.getPriNombreUsuario() + "+" + request.getPriApellidoUsuario() + "&background=6B8F71&color=fff&size=200")
                .activo(true)
                .usuario(usuario)
                .valorTerapiaIndividualFonasa(tarifa.getValorTerapiaIndividualFonasa())
                .valorTerapiaIndividualIsapre(tarifa.getValorTerapiaIndividualIsapre())
                .valorTerapiaFamiliarFonasa(tarifa.getValorTerapiaFamiliarFonasa())
                .valorTerapiaFamiliarIsapre(tarifa.getValorTerapiaFamiliarIsapre())
                .build();

        Especialista savedEsp = especialistaRepository.save(especialista);

        String token = jwtConfig.generateToken(usuario, usuario.getRut(), usuario.getRol().getNombre());

        return AuthResponse.builder()
                .token(token)
                .userRut(usuario.getRut())
                .nombre(usuario.getPriNombreUsuario() + " " + usuario.getPriApellidoUsuario())
                .email(usuario.getEmail())
                .rol(usuario.getRol().getNombre())
                .especialistaId(savedEsp.getId())
                .build();
    }
}
