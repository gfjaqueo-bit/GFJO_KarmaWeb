package com.example.karma.ficha.services;

import com.example.karma.especialista.models.entities.Especialista;
import com.example.karma.especialista.repositories.EspecialistaRepository;
import com.example.karma.exception.BadRequestException;
import com.example.karma.exception.ResourceNotFoundException;
import com.example.karma.ficha.models.entities.*;
import com.example.karma.ficha.models.requests.EvaluacionRiesgoRequest;
import com.example.karma.ficha.models.requests.FichaClinicaRequest;
import com.example.karma.ficha.models.requests.NotaSesionRequest;
import com.example.karma.ficha.repositories.*;
import com.example.karma.sesion.models.entities.Sesion;
import com.example.karma.sesion.repositories.SesionRepository;
import com.example.karma.usuario.models.entities.Usuario;
import com.example.karma.usuario.repositories.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FichaClinicaServiceImpl implements FichaClinicaService {

    private final FichaClinicaRepository fichaClinicaRepository;
    private final NotaSesionRepository notaSesionRepository;
    private final EvaluacionRiesgoRepository evaluacionRiesgoRepository;
    private final HistorialAtencionPsicologicaRepository historialRepository;
    private final UsuarioRepository usuarioRepository;
    private final EspecialistaRepository especialistaRepository;
    private final SesionRepository sesionRepository;

    @Override
    @Transactional
    public FichaClinica crear(FichaClinicaRequest request) {
        if (fichaClinicaRepository.findByPacienteRut(request.getRutPaciente()).isPresent()) {
            throw new BadRequestException("El paciente ya tiene una ficha clínica registrada");
        }

        Usuario paciente = usuarioRepository.findById(request.getRutPaciente())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", request.getRutPaciente()));

        Especialista especialista = null;
        if (request.getIdEspecialistaTratante() != null) {
            especialista = especialistaRepository.findById(request.getIdEspecialistaTratante())
                    .orElseThrow(() -> new ResourceNotFoundException("Especialista", request.getIdEspecialistaTratante()));
        }

        String numeroFicha = "FC-" + DateTimeFormatter.ofPattern("yyyyMMddHHmmss").format(LocalDateTime.now());

        FichaClinica ficha = FichaClinica.builder()
                .numeroFicha(numeroFicha)
                .paciente(paciente)
                .contactoEmergencia(paciente.getContactoEmergencia())
                .especialistaTratante(especialista)
                .ocupacionPaciente(request.getOcupacionPaciente())
                .motivoConsulta(request.getMotivoConsulta())
                .expectativasProceso(request.getExpectativasProceso())
                .modalidadAtencion(request.getModalidadAtencion())
                .modalidadIngreso(request.getModalidadIngreso())
                .historialFamiliar(request.getHistorialFamiliar())
                .historialMedico(request.getHistorialMedico())
                .historialSocial(request.getHistorialSocial())
                .historialEscolarLaboral(request.getHistorialEscolarLaboral())
                .antecedentesTratamientosPrevios(request.getAntecedentesTratamientosPrevios())
                .examenApariencia(request.getExamenApariencia())
                .examenConciencia(request.getExamenConciencia())
                .examenAnimo(request.getExamenAnimo())
                .examenAfecto(request.getExamenAfecto())
                .examenAtencion(request.getExamenAtencion())
                .examenOrientacion(request.getExamenOrientacion())
                .examenMemoria(request.getExamenMemoria())
                .examenPensamiento(request.getExamenPensamiento())
                .build();

        return fichaClinicaRepository.save(ficha);
    }

    @Override
    public FichaClinica getById(Long id) {
        return fichaClinicaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FichaClinica", id));
    }

    @Override
    public FichaClinica getByPacienteRut(String rut) {
        return fichaClinicaRepository.findByPacienteRut(rut)
                .orElseThrow(() -> new ResourceNotFoundException("FichaClinica del paciente", rut));
    }

    @Override
    @Transactional
    public FichaClinica update(Long id, FichaClinicaRequest request) {
        FichaClinica ficha = getById(id);

        if (request.getIdEspecialistaTratante() != null) {
            Especialista especialista = especialistaRepository.findById(request.getIdEspecialistaTratante())
                    .orElseThrow(() -> new ResourceNotFoundException("Especialista", request.getIdEspecialistaTratante()));
            ficha.setEspecialistaTratante(especialista);
        }
        if (request.getOcupacionPaciente() != null) ficha.setOcupacionPaciente(request.getOcupacionPaciente());
        if (request.getMotivoConsulta() != null) ficha.setMotivoConsulta(request.getMotivoConsulta());
        if (request.getExpectativasProceso() != null) ficha.setExpectativasProceso(request.getExpectativasProceso());
        if (request.getModalidadAtencion() != null) ficha.setModalidadAtencion(request.getModalidadAtencion());
        if (request.getModalidadIngreso() != null) ficha.setModalidadIngreso(request.getModalidadIngreso());
        if (request.getHistorialFamiliar() != null) ficha.setHistorialFamiliar(request.getHistorialFamiliar());
        if (request.getHistorialMedico() != null) ficha.setHistorialMedico(request.getHistorialMedico());
        if (request.getHistorialSocial() != null) ficha.setHistorialSocial(request.getHistorialSocial());
        if (request.getHistorialEscolarLaboral() != null) ficha.setHistorialEscolarLaboral(request.getHistorialEscolarLaboral());
        if (request.getAntecedentesTratamientosPrevios() != null) ficha.setAntecedentesTratamientosPrevios(request.getAntecedentesTratamientosPrevios());
        if (request.getExamenApariencia() != null) ficha.setExamenApariencia(request.getExamenApariencia());
        if (request.getExamenConciencia() != null) ficha.setExamenConciencia(request.getExamenConciencia());
        if (request.getExamenAnimo() != null) ficha.setExamenAnimo(request.getExamenAnimo());
        if (request.getExamenAfecto() != null) ficha.setExamenAfecto(request.getExamenAfecto());
        if (request.getExamenAtencion() != null) ficha.setExamenAtencion(request.getExamenAtencion());
        if (request.getExamenOrientacion() != null) ficha.setExamenOrientacion(request.getExamenOrientacion());
        if (request.getExamenMemoria() != null) ficha.setExamenMemoria(request.getExamenMemoria());
        if (request.getExamenPensamiento() != null) ficha.setExamenPensamiento(request.getExamenPensamiento());

        return fichaClinicaRepository.save(ficha);
    }

    @Override
    public List<FichaClinica> getByEspecialista(Long especialistaId) {
        return fichaClinicaRepository.findByEspecialistaTratanteId(especialistaId);
    }

    @Override
    @Transactional
    public NotaSesion agregarNota(Long idFicha, NotaSesionRequest request) {
        FichaClinica ficha = getById(idFicha);

        Sesion sesion = null;
        if (request.getIdSesion() != null) {
            sesion = sesionRepository.findById(request.getIdSesion())
                    .orElseThrow(() -> new ResourceNotFoundException("Sesion", request.getIdSesion()));
        }

        NotaSesion nota = NotaSesion.builder()
                .fichaClinica(ficha)
                .sesion(sesion)
                .fechaNota(request.getFechaNota() != null ? request.getFechaNota() : LocalDate.now())
                .subjetivo(request.getSubjetivo())
                .objetivo(request.getObjetivo())
                .analisis(request.getAnalisis())
                .plan(request.getPlan())
                .build();

        return notaSesionRepository.save(nota);
    }

    @Override
    @Transactional
    public EvaluacionRiesgo agregarEvaluacion(Long idFicha, EvaluacionRiesgoRequest request) {
        FichaClinica ficha = getById(idFicha);

        EvaluacionRiesgo evaluacion = EvaluacionRiesgo.builder()
                .fichaClinica(ficha)
                .fechaObservacion(request.getFechaObservacion() != null ? request.getFechaObservacion() : LocalDate.now())
                .riesgoSuicida(request.getRiesgoSuicida())
                .riesgoAutoHeteroagresion(request.getRiesgoAutoHeteroagresion())
                .temasTratados(request.getTemasTratados())
                .acuerdosCompromisos(request.getAcuerdosCompromisos())
                .build();

        return evaluacionRiesgoRepository.save(evaluacion);
    }

    @Override
    public List<NotaSesion> getNotasByFicha(Long idFicha) {
        return notaSesionRepository.findByFichaClinicaIdFichaOrderByFechaNotaDesc(idFicha);
    }

    @Override
    public List<EvaluacionRiesgo> getEvaluacionesByFicha(Long idFicha) {
        return evaluacionRiesgoRepository.findByFichaClinicaIdFichaOrderByFechaObservacionDesc(idFicha);
    }

    @Override
    public List<HistorialAtencionPsicologica> getHistorialByFicha(Long idFicha) {
        return historialRepository.findByFichaClinicaIdFichaOrderByFechaInicioDesc(idFicha);
    }
}
