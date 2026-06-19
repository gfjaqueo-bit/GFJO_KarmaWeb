package com.example.karma.especialista.services;

import com.example.karma.especialista.foto.EspecialistaFoto;
import com.example.karma.especialista.foto.EspecialistaFotoRepository;
import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.models.entities.EspecialistaServicio;
import com.example.karma.especialista.models.entities.Plataforma;
import com.example.karma.especialista.models.entities.RedSocial;
import com.example.karma.especialista.models.requests.EspecialistaServicioRequest;
import com.example.karma.especialista.models.requests.EspecialistaTarifaRequest;
import com.example.karma.especialista.models.requests.EspecialistaUpdateRequest;
import com.example.karma.especialista.models.requests.RedSocialRequest;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.especialista.repositories.EspecialistaServicioRepository;
import com.example.karma.especialista.repositories.PlataformaRepository;
import com.example.karma.especialista.repositories.RedSocialRepository;
import com.example.karma.exception.BadRequestException;
import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.servicio.models.entities.Servicio;
import com.example.karma.servicio.repositories.ServicioRepository;
import com.example.karma.usuario.repositories.UsuarioRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class EspecialistaServiceImpl implements EspecialistaService {

    private final EspecialistaRepository especialistaRepository;
    private final EspecialistaServicioRepository especialistaServicioRepository;
    private final RedSocialRepository redSocialRepository;
    private final ServicioRepository servicioRepository;
    private final PlataformaRepository plataformaRepository;
    private final UsuarioRepository usuarioRepository;
    private final JavaMailSender mailSender;
    private final EspecialistaFotoRepository fotoRepository;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${karma.admin.email:karmaadmin@karma.cl}")
    private String adminEmail;

    @Value("${karma.app.base-url:http://localhost:5050}")
    private String appBaseUrl;

    @Override
    public List<Especialista> getAllActivos() {
        return especialistaRepository.findAllByActivoTrue();
    }

    @Override
    public List<Especialista> getAll() {
        return especialistaRepository.findAll();
    }

    @Override
    public Especialista getById(Long id) {
        return especialistaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Especialista", id));
    }

    @Override
    public Especialista getMiPerfil(Authentication authentication) {
        String email = authentication.getName();
        String rut = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"))
                .getRut();
        return especialistaRepository.findByUsuarioRut(rut)
                .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));
    }

    @Override
    @Transactional
    public Especialista updateMiPerfil(Authentication authentication, EspecialistaUpdateRequest request) {
        Especialista especialista = getMiPerfil(authentication);
        if (request.getDescripcionCorta() != null) especialista.setDescripcionCorta(request.getDescripcionCorta());
        if (request.getDescripcionLarga() != null) especialista.setDescripcionLarga(request.getDescripcionLarga());
        if (request.getAniosExperiencia() != null) especialista.setAniosExperiencia(request.getAniosExperiencia());
        if (request.getFotoUrl() != null) especialista.setFotoUrl(request.getFotoUrl());
        return especialistaRepository.save(especialista);
    }

    @Override
    public void solicitarCambioAdmin(Authentication authentication, String tipo, String detalle) {
        Especialista esp = getMiPerfil(authentication);
        String nombreEsp = esp.getUsuario().getPriNombreUsuario() + " " + esp.getUsuario().getPriApellidoUsuario();
        String emailEsp  = esp.getUsuario().getEmail();
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(adminEmail);
            helper.setSubject("Solicitud de cambio de perfil — " + nombreEsp);
            String html = """
                    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
                      <h2 style="color:#2C3E2D;">Solicitud de cambio de perfil</h2>
                      <p><strong>Especialista:</strong> %s</p>
                      <p><strong>Email:</strong> %s</p>
                      <p><strong>Tipo de cambio solicitado:</strong> %s</p>
                      <div style="background:#EDE8E0;padding:16px;border-radius:8px;margin:16px 0;">
                        <p><strong>Detalle:</strong></p>
                        <p>%s</p>
                      </div>
                      <p style="color:#7A6E68;font-size:13px;">Por favor, revisa y aplica los cambios en el panel de administración.</p>
                    </div>
                    """.formatted(nombreEsp, emailEsp, tipo, detalle);
            helper.setText(html, true);
            mailSender.send(message);
            log.info("Solicitud de cambio enviada al admin por: {}", emailEsp);
        } catch (MessagingException e) {
            log.error("Error al enviar solicitud de cambio: {}", e.getMessage());
        }
    }

    @Override
    @Transactional
    public Especialista updatePerfil(Long id, EspecialistaUpdateRequest request) {
        Especialista especialista = getById(id);
        if (request.getTitulo() != null) especialista.setTitulo(request.getTitulo());
        if (request.getDescripcionCorta() != null) especialista.setDescripcionCorta(request.getDescripcionCorta());
        if (request.getDescripcionLarga() != null) especialista.setDescripcionLarga(request.getDescripcionLarga());
        if (request.getAniosExperiencia() != null) especialista.setAniosExperiencia(request.getAniosExperiencia());
        if (request.getFotoUrl() != null) especialista.setFotoUrl(request.getFotoUrl());
        if (request.getActivo() != null) especialista.setActivo(request.getActivo());
        return especialistaRepository.save(especialista);
    }

    @Override
    @Transactional
    public Especialista updateTarifa(Long id, EspecialistaTarifaRequest request) {
        Especialista especialista = getById(id);
        if (request.getValorTerapiaIndividualFonasa() == null
                && request.getValorTerapiaIndividualIsapre() == null
                && request.getValorTerapiaIndividualParticular() == null
                && request.getValorTerapiaFamiliarFonasa() == null
                && request.getValorTerapiaFamiliarIsapre() == null
                && request.getValorTerapiaFamiliarParticular() == null) {
            throw new BadRequestException("Debe especificar al menos un valor de tarifa");
        }
        especialista.setValorTerapiaIndividualFonasa(request.getValorTerapiaIndividualFonasa());
        especialista.setValorTerapiaIndividualIsapre(request.getValorTerapiaIndividualIsapre());
        especialista.setValorTerapiaIndividualParticular(request.getValorTerapiaIndividualParticular());
        especialista.setValorTerapiaFamiliarFonasa(request.getValorTerapiaFamiliarFonasa());
        especialista.setValorTerapiaFamiliarIsapre(request.getValorTerapiaFamiliarIsapre());
        especialista.setValorTerapiaFamiliarParticular(request.getValorTerapiaFamiliarParticular());
        return especialistaRepository.save(especialista);
    }

    @Override
    @Transactional
    public EspecialistaServicio addServicio(Long especialistaId, EspecialistaServicioRequest request) {
        Especialista especialista = getById(especialistaId);
        Servicio servicio = servicioRepository.findById(request.getServicioId())
                .orElseThrow(() -> new ResourceNotFoundException("Servicio", request.getServicioId()));

        Optional<EspecialistaServicio> existente = especialistaServicioRepository
                .findByEspecialistaIdAndServicioId(especialistaId, request.getServicioId());

        if (existente.isPresent()) {
            EspecialistaServicio es = existente.get();
            if (Boolean.TRUE.equals(es.getActivo())) {
                throw new BadRequestException("El especialista ya tiene asignado este servicio");
            }
            es.setActivo(true);
            return especialistaServicioRepository.save(es);
        }

        return especialistaServicioRepository.save(EspecialistaServicio.builder()
                .especialista(especialista)
                .servicio(servicio)
                .activo(true)
                .build());
    }

    @Override
    @Transactional
    public Especialista setServiciosBulk(Long especialistaId, List<Long> servicioIds) {
        getById(especialistaId);

        List<EspecialistaServicio> todas = especialistaServicioRepository.findByEspecialistaId(especialistaId);
        Set<Long> idsAActivar = new HashSet<>(servicioIds);

        // Actualiza el flag activo en los registros existentes
        for (EspecialistaServicio es : todas) {
            boolean debeActivar = idsAActivar.remove(es.getServicio().getId());
            if (!Boolean.valueOf(debeActivar).equals(es.getActivo())) {
                es.setActivo(debeActivar);
                especialistaServicioRepository.save(es);
            }
        }

        // Crea registros nuevos para servicios que nunca tuvo
        Especialista especialista = getById(especialistaId);
        for (Long sid : idsAActivar) {
            Servicio servicio = servicioRepository.findById(sid)
                    .orElseThrow(() -> new ResourceNotFoundException("Servicio", sid));
            especialistaServicioRepository.save(EspecialistaServicio.builder()
                    .especialista(especialista)
                    .servicio(servicio)
                    .activo(true)
                    .build());
        }

        return getById(especialistaId);
    }

    @Override
    @Transactional
    public void removeServicio(Long especialistaId, Long especialistaServicioId) {
        EspecialistaServicio es = especialistaServicioRepository.findById(especialistaServicioId)
                .orElseThrow(() -> new ResourceNotFoundException("EspecialistaServicio", especialistaServicioId));
        if (!es.getEspecialista().getId().equals(especialistaId)) {
            throw new BadRequestException("Este servicio no pertenece al especialista indicado");
        }
        es.setActivo(false);
        especialistaServicioRepository.save(es);
    }

    @Override
    @Transactional
    public RedSocial addRedSocial(Long especialistaId, RedSocialRequest request) {
        Especialista especialista = getById(especialistaId);
        Plataforma plataforma = plataformaRepository.findById(request.getPlataformaId())
                .orElseThrow(() -> new ResourceNotFoundException("Plataforma", request.getPlataformaId()));
        return redSocialRepository.save(RedSocial.builder()
                .especialista(especialista)
                .plataforma(plataforma)
                .url(request.getUrl())
                .build());
    }

    @Override
    @Transactional
    public void removeRedSocial(Long redSocialId) {
        RedSocial red = redSocialRepository.findById(redSocialId)
                .orElseThrow(() -> new ResourceNotFoundException("RedSocial", redSocialId));
        redSocialRepository.delete(red);
    }

    @Override
    @Transactional
    public Especialista uploadFoto(Long especialistaId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("El archivo de foto no puede estar vacío");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Solo se permiten archivos de imagen (jpg, png, webp, etc.)");
        }

        byte[] datos;
        try {
            datos = file.getBytes();
        } catch (IOException e) {
            throw new BadRequestException("Error al leer el archivo de imagen");
        }

        EspecialistaFoto foto = fotoRepository.findByEspecialistaId(especialistaId)
                .orElse(EspecialistaFoto.builder().especialistaId(especialistaId).build());

        foto.setDatos(datos);
        foto.setContentType(contentType);
        foto.setDescripcion(file.getOriginalFilename());
        foto.setFechaCarga(LocalDateTime.now());
        fotoRepository.save(foto);

        Especialista especialista = getById(especialistaId);
        especialista.setFotoUrl(appBaseUrl + "/api/especialistas/" + especialistaId + "/foto");
        return especialistaRepository.save(especialista);
    }

    @Override
    public EspecialistaFoto getFoto(Long especialistaId) {
        return fotoRepository.findByEspecialistaId(especialistaId)
                .orElseThrow(() -> new ResourceNotFoundException("Foto del especialista", especialistaId));
    }
}
