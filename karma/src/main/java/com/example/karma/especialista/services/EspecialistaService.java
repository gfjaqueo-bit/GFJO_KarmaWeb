package com.example.karma.especialista.services;

import com.example.karma.especialista.foto.EspecialistaFoto;
import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.models.entities.EspecialistaServicio;
import com.example.karma.especialista.models.entities.RedSocial;
import com.example.karma.especialista.models.requests.EspecialistaServicioRequest;
import com.example.karma.especialista.models.requests.EspecialistaTarifaRequest;
import com.example.karma.especialista.models.requests.EspecialistaUpdateRequest;
import com.example.karma.especialista.models.requests.RedSocialRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface EspecialistaService {

    List<Especialista> getAllActivos();

    List<Especialista> getAll();

    Especialista getById(Long id);

    Especialista getMiPerfil(Authentication authentication);

    Especialista updateMiPerfil(Authentication authentication, EspecialistaUpdateRequest request);

    void solicitarCambioAdmin(Authentication authentication, String tipo, String detalle);

    Especialista updatePerfil(Long id, EspecialistaUpdateRequest request);

    Especialista updateTarifa(Long id, EspecialistaTarifaRequest request);

    EspecialistaServicio addServicio(Long especialistaId, EspecialistaServicioRequest request);

    Especialista setServiciosBulk(Long especialistaId, List<Long> servicioIds);

    void removeServicio(Long especialistaId, Long especialistaServicioId);

    RedSocial addRedSocial(Long especialistaId, RedSocialRequest request);

    void removeRedSocial(Long redSocialId);

    Especialista uploadFoto(Long especialistaId, MultipartFile file);

    EspecialistaFoto getFoto(Long especialistaId);
}
