package com.example.karma.patologia.services;

import com.example.karma.exception.BadRequestException;
import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.patologia.models.entities.PacientePatologia;
import com.example.karma.patologia.models.entities.PacientePatologiaId;
import com.example.karma.patologia.models.entities.Patologia;
import com.example.karma.patologia.repositories.PacientePatologiaRepository;
import com.example.karma.patologia.repositories.PatologiaRepository;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PatologiaServiceImpl implements PatologiaService {

    private final PatologiaRepository patologiaRepository;
    private final PacientePatologiaRepository pacientePatologiaRepository;
    private final UsuarioRepository usuarioRepository;

    @Override
    public List<Patologia> getAllActivas() {
        return patologiaRepository.findAllByActivoTrue();
    }

    @Override
    public Patologia getById(Long id) {
        return patologiaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patologia", id));
    }

    @Override
    @Transactional
    public Patologia create(Patologia patologia) {
        return patologiaRepository.save(patologia);
    }

    @Override
    @Transactional
    public Patologia update(Long id, Patologia request) {
        Patologia patologia = getById(id);
        if (request.getNombrePatologia() != null) patologia.setNombrePatologia(request.getNombrePatologia());
        if (request.getDescripcion() != null) patologia.setDescripcion(request.getDescripcion());
        if (request.getActivo() != null) patologia.setActivo(request.getActivo());
        return patologiaRepository.save(patologia);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Patologia patologia = getById(id);
        patologia.setActivo(false);
        patologiaRepository.save(patologia);
    }

    @Override
    @Transactional
    public PacientePatologia asignarPatologia(String rutPaciente, Long idPatologia, LocalDate fechaDiagnostico, String observaciones) {
        Usuario paciente = usuarioRepository.findById(rutPaciente)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", rutPaciente));
        Patologia patologia = getById(idPatologia);

        PacientePatologiaId pk = new PacientePatologiaId(rutPaciente, idPatologia);
        if (pacientePatologiaRepository.existsById(pk)) {
            throw new BadRequestException("El paciente ya tiene asignada esta patología");
        }

        PacientePatologia pp = PacientePatologia.builder()
                .id(pk)
                .paciente(paciente)
                .patologia(patologia)
                .fechaDiagnostico(fechaDiagnostico)
                .observaciones(observaciones)
                .build();

        return pacientePatologiaRepository.save(pp);
    }

    @Override
    @Transactional
    public void removerPatologia(String rutPaciente, Long idPatologia) {
        PacientePatologiaId pk = new PacientePatologiaId(rutPaciente, idPatologia);
        PacientePatologia pp = pacientePatologiaRepository.findById(pk)
                .orElseThrow(() -> new ResourceNotFoundException("Patología no asignada al paciente"));
        pacientePatologiaRepository.delete(pp);
    }

    @Override
    public List<PacientePatologia> getPatologiasByPaciente(String rutPaciente) {
        return pacientePatologiaRepository.findByIdRutPaciente(rutPaciente);
    }
}
