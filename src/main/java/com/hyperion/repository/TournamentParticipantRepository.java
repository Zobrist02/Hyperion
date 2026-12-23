package com.hyperion.repository;

import com.hyperion.entity.TournamentParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TournamentParticipantRepository extends JpaRepository<TournamentParticipant, Long> {

    boolean existsByTournamentIdAndPlayerId(Long tournamentId, Long playerId);

    long countByTournamentId(Long tournamentId);

    Optional<TournamentParticipant> findByTournamentIdAndPlayerId(
            Long tournamentId,
            Long playerId
    );
}