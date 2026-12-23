package com.hyperion.repository;

import com.hyperion.entity.Tournament;
import com.hyperion.enums.Status;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TournamentRepository extends JpaRepository<Tournament, Long> {

    List<Tournament> findByStatus(Status status);

    Optional<Tournament> findById(Long id);

    List<Tournament> findByOrganizer_Id(Long organizerId);
}
