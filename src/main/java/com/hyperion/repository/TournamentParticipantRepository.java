package com.hyperion.repository;

import com.hyperion.entity.TournamentParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TournamentParticipantRepository extends JpaRepository<TournamentParticipant, Long> {
}