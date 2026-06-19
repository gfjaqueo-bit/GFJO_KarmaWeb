package com.example.karma.patologia.repositories;

import com.example.karma.patologia.models.entities.Patologia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PatologiaRepository extends JpaRepository<Patologia, Long> {

    List<Patologia> findAllByActivoTrue();
}
