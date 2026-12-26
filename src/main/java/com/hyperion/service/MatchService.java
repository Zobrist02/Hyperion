package com.hyperion.service;

import com.hyperion.dto.MatchResponseDto;
import com.hyperion.entity.Tournament;
import com.hyperion.entity.TournamentMatch;
import com.hyperion.entity.TournamentParticipant;
import com.hyperion.entity.User;
import com.hyperion.enums.FinalMatchResult;
import com.hyperion.enums.MatchStatus;
import com.hyperion.enums.PlayerResult;
import com.hyperion.enums.Status;
import com.hyperion.repository.TournamentMatchRepository;
import com.hyperion.repository.TournamentParticipantRepository;
import com.hyperion.repository.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final TournamentMatchRepository matchRepository;

    private final TournamentParticipantRepository participantRepository;

    private final TournamentRepository tournamentRepository;

    @Transactional
    public void createRoundRobinMatches(
            Tournament tournament,
            List<User> players
    ) {
        createRoundRobinMatches(tournament, players, 1);
    }

    private void createRoundRobinMatches(
            Tournament tournament,
            List<User> players,
            int firstRoundNumber
    ) {
        List<User> rotation = new ArrayList<>(players);

        if (rotation.size() % 2 != 0) {
            rotation.add(null);
        }

        int slotCount = rotation.size();
        List<TournamentMatch> matches = new ArrayList<>();
        Instant now = Instant.now();

        for (int round = 1; round < slotCount; round++) {
            for (int i = 0; i < slotCount / 2; i++) {
                User player1 = rotation.get(i);
                User player2 = rotation.get(slotCount - 1 - i);

                if (player1 != null && player2 != null) {
                    TournamentMatch match = new TournamentMatch();
                    match.setTournament(tournament);
                    match.setRoundNumber(firstRoundNumber + round - 1);
                    match.setPlayer1(player1);
                    match.setPlayer2(player2);
                    match.setStatus(MatchStatus.SCHEDULED);
                    match.setUpdatedAt(now);

                    matches.add(match);
                }
            }

            User lastPlayer = rotation.remove(slotCount - 1);
            rotation.add(1, lastPlayer);
        }

        matchRepository.saveAll(matches);
    }

    @Transactional(readOnly = true)
    public List<MatchResponseDto> getMatchesForPlayer(User player) {
        return matchRepository
                .findByPlayer1_IdOrPlayer2_IdOrderByTournament_IdAscRoundNumberAsc(
                        player.getId(),
                        player.getId()
                )
                .stream()
                .map(MatchResponseDto::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MatchResponseDto> getConflictingMatchesForOrganizer(User organizer) {
        return matchRepository
                .findByTournament_Organizer_IdAndStatusOrderByTournament_IdAscRoundNumberAsc(
                        organizer.getId(),
                        MatchStatus.CONFLICT
                )
                .stream()
                .map(MatchResponseDto::new)
                .toList();
    }
    @Transactional
    public MatchResponseDto resolveConflictingMatch(
            Long matchId,
            FinalMatchResult finalResult,
            User organizer
    ) {
        TournamentMatch match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Match not found"
                ));

        Long tournamentOrganizerId =
                match.getTournament().getOrganizer().getId();

        if (!tournamentOrganizerId.equals(organizer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the tournament organizer can resolve this match"
            );
        }

        if (match.getStatus() != MatchStatus.CONFLICT) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This match is not in conflict"
            );
        }

        match.setFinalResult(finalResult);
        match.setStatus(MatchStatus.COMPLETED);
        match.setUpdatedAt(Instant.now());

        updateParticipantStats(match);

        TournamentMatch savedMatch = matchRepository.save(match);
        checkTournamentCompletion(savedMatch.getTournament().getId());
        return new MatchResponseDto(savedMatch);
    }

    @Transactional
    public MatchResponseDto updatePlayerResult(
            Long matchId,
            PlayerResult result,
            User player
    ) {
        TournamentMatch match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Match not found"
                ));

        boolean isPlayer1 = match.getPlayer1().getId().equals(player.getId());
        boolean isPlayer2 = match.getPlayer2().getId().equals(player.getId());
        boolean matchCompleted = false;

        if (!isPlayer1 && !isPlayer2) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not a player in this match"
            );
        }

        if (isPlayer1 && match.getPlayer1Result() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already submitted your result"
            );
        }

        if (isPlayer2 && match.getPlayer2Result() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already submitted your result"
            );
        }

        if (isPlayer1) {
            match.setPlayer1Result(result);
        } else {
            match.setPlayer2Result(result);
        }

        PlayerResult player1Result = match.getPlayer1Result();
        PlayerResult player2Result = match.getPlayer2Result();

        if (player1Result != null && player2Result != null) {
            if (!resultsAgree(player1Result, player2Result)) {
                match.setStatus(MatchStatus.CONFLICT);
                match.setFinalResult(null);
            } else {
                match.setFinalResult(getFinalResult(player1Result));
                match.setStatus(MatchStatus.COMPLETED);
                updateParticipantStats(match);
                matchCompleted = true;
            }
        }

        match.setUpdatedAt(Instant.now());

        TournamentMatch savedMatch = matchRepository.save(match);

        if (matchCompleted) {
            checkTournamentCompletion(savedMatch.getTournament().getId());
        }

        return new MatchResponseDto(savedMatch);
    }

    private boolean resultsAgree(
            PlayerResult player1Result,
            PlayerResult player2Result
    ) {
        return switch (player1Result) {
            case WIN -> player2Result == PlayerResult.LOSS;
            case LOSS -> player2Result == PlayerResult.WIN;
            case DRAW -> player2Result == PlayerResult.DRAW;
        };
    }

    private FinalMatchResult getFinalResult(PlayerResult player1Result) {
        return switch (player1Result) {
            case WIN -> FinalMatchResult.PLAYER_1_WIN;
            case LOSS -> FinalMatchResult.PLAYER_2_WIN;
            case DRAW -> FinalMatchResult.DRAW;
        };
    }

    private void updateParticipantStats(TournamentMatch match) {
        Tournament tournament = match.getTournament();

        TournamentParticipant player1Participant =
                participantRepository.findByTournamentIdAndPlayerId(
                        tournament.getId(),
                        match.getPlayer1().getId()
                ).orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Player 1 is not registered in this tournament"
                ));

        TournamentParticipant player2Participant =
                participantRepository.findByTournamentIdAndPlayerId(
                        tournament.getId(),
                        match.getPlayer2().getId()
                ).orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Player 2 is not registered in this tournament"
                ));

        player1Participant.setMatchesPlayed(
                player1Participant.getMatchesPlayed() + 1
        );
        player2Participant.setMatchesPlayed(
                player2Participant.getMatchesPlayed() + 1
        );

        if (match.getFinalResult() == FinalMatchResult.DRAW) {
            player1Participant.setDraws(player1Participant.getDraws() + 1);
            player2Participant.setDraws(player2Participant.getDraws() + 1);

            player1Participant.setPoints(player1Participant.getPoints() + 1);
            player2Participant.setPoints(player2Participant.getPoints() + 1);

        } else if (match.getFinalResult() == FinalMatchResult.PLAYER_1_WIN) {
            player1Participant.setWins(player1Participant.getWins() + 1);
            player2Participant.setLosses(player2Participant.getLosses() + 1);

            player1Participant.setPoints(player1Participant.getPoints() + 2);

        } else {
            player1Participant.setLosses(player1Participant.getLosses() + 1);
            player2Participant.setWins(player2Participant.getWins() + 1);

            player2Participant.setPoints(player2Participant.getPoints() + 2);
        }

        participantRepository.save(player1Participant);
        participantRepository.save(player2Participant);
    }

    private void checkTournamentCompletion(Long tournamentId) {
        Tournament tournament = tournamentRepository.findByIdForUpdate(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Tournament not found"
                ));

        if (tournament.getStatus() != Status.ONGOING) {
            return;
        }

        boolean unfinishedMatches =
                matchRepository.existsByTournament_IdAndStatusNot(
                        tournamentId,
                        MatchStatus.COMPLETED
                );

        if (unfinishedMatches) {
            return;
        }

        List<TournamentParticipant> participants =
                participantRepository.findByTournamentIdOrderByIdAsc(tournamentId);

        if (participants.isEmpty()) {
            return;
        }

        int highestPoints = participants.stream()
                .mapToInt(TournamentParticipant::getPoints)
                .max()
                .orElseThrow();

        List<TournamentParticipant> leaders = participants.stream()
                .filter(participant -> participant.getPoints() == highestPoints)
                .toList();

        if (leaders.size() == 1) {
            tournament.setWinner(leaders.getFirst().getPlayer());
            tournament.setStatus(Status.COMPLETED);
            return;
        }

        List<User> tiedPlayers = leaders.stream()
                .map(TournamentParticipant::getPlayer)
                .toList();

        int firstRoundNumber =
                matchRepository.findMaxRoundNumberByTournamentId(tournamentId) + 1;

        createRoundRobinMatches(tournament, tiedPlayers, firstRoundNumber);
    }
}