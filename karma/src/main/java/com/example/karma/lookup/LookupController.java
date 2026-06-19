package com.example.karma.lookup;

import com.example.karma.usuario.models.entities.EstadoCivil;
import com.example.karma.usuario.models.entities.Genero;
import com.example.karma.usuario.models.entities.SexoBiologico;
import com.example.karma.usuario.repositories.EstadoCivilRepository;
import com.example.karma.usuario.repositories.GeneroRepository;
import com.example.karma.usuario.repositories.SexoBiologicoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/lookup")
@RequiredArgsConstructor
public class LookupController {

    private final EstadoCivilRepository estadoCivilRepository;
    private final SexoBiologicoRepository sexoBiologicoRepository;
    private final GeneroRepository generoRepository;

    @GetMapping("/estados-civiles")
    public ResponseEntity<List<EstadoCivil>> getEstadosCiviles() {
        return ResponseEntity.ok(estadoCivilRepository.findAll(Sort.by("id")));
    }

    @GetMapping("/sexo-biologico")
    public ResponseEntity<List<SexoBiologico>> getSexoBiologico() {
        return ResponseEntity.ok(sexoBiologicoRepository.findAll(Sort.by("id")));
    }

    @GetMapping("/genero")
    public ResponseEntity<List<Genero>> getGenero() {
        return ResponseEntity.ok(generoRepository.findAll(Sort.by("id")));
    }
}
