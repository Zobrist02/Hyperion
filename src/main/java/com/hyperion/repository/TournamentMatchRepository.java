package com.hyperion.repository;

import com.hyperion.entity.TournamentMatch;
import com.hyperion.enums.MatchStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TournamentMatchRepository extends JpaRepository<TournamentMatch, Long> {

    List<TournamentMatch>
    findByPlayer1_IdOrPlayer2_IdOrderByTournament_IdAscRoundNumberAsc(
            Long player1Id,
            Long player2Id
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM TournamentMatch m WHERE m.id = :matchId")
    Optional<TournamentMatch> findByIdForUpdate(@Param("matchId") Long matchId);

    List<TournamentMatch>
    findByTournament_Organizer_IdAndStatusOrderByTournament_IdAscRoundNumberAsc(
            Long organizerId,
            MatchStatus status
    );
    boolean existsByTournament_IdAndStatusNot(
            Long tournamentId,
            MatchStatus status
    );

    @Query("""
       SELECT COALESCE(MAX(m.roundNumber), 0)
       FROM TournamentMatch m
       WHERE m.tournament.id = :tournamentId
       """)
    int findMaxRoundNumberByTournamentId(
            @Param("tournamentId") Long tournamentId
    );
}