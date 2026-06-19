package com.example.karma.usuario.services;

import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.paciente.foto.PacienteFoto;
import com.example.karma.usuario.models.requests.AdminUsuarioUpdateRequest;
import com.example.karma.usuario.models.requests.ContactoEmergenciaRequest;
import com.example.karma.usuario.models.requests.UsuarioUpdateRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface UsuarioService {

    Usuario getUsuarioActual(Authentication authentication);

    Usuario updateUsuarioActual(Authentication authentication, UsuarioUpdateRequest request);

    Usuario updateContactoEmergencia(Authentication authentication, ContactoEmergenciaRequest request);

    List<Usuario> getAllUsuarios();

    Usuario getUsuarioByRut(String rut);

    Usuario updateUsuarioByAdmin(String rut, AdminUsuarioUpdateRequest request);

    void deleteUsuario(String rut);

    Usuario toggleEstadoCuenta(String rut);

    void resetPassword(String rut, String newPassword);

    Usuario uploadFotoPaciente(String rut, MultipartFile file);

    PacienteFoto getFotoPaciente(String rut);
}
