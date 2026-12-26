package com.hyperion.repository;

import com.hyperion.entity.TournamentParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TournamentParticipantRepository extends JpaRepository<TournamentParticipant, Long> {

    boolean existsByTournamentIdAndPlayerId(Long tournamentId, Long playerId);

    long countByTournamentId(Long tournamentId);

    Optional<TournamentParticipant> findByTournamentIdAndPlayerId(
            Long tournamentId,
            Long playerId
    );

    List<TournamentParticipant> findByPlayer_IdOrderByJoinedAtDesc(Long playerId);

    List<TournamentParticipant> findByTournamentIdOrderByIdAsc(Long tournamentId);

    List<TournamentParticipant> findByTournamentIdOrderByPointsDescWinsDescLossesAscPlayer_UsernameAsc(Long tournamentId);
}
