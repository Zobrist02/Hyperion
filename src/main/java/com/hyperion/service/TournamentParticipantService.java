package com.hyperion.service;

import com.hyperion.dto.TournamentParticipantResponseDto;
import com.hyperion.dto.TournamentResponseDto;
import com.hyperion.dto.TournamentRegisteredPlayerResponseDto;
import com.hyperion.dto.TournamentStandingResponseDto;
import com.hyperion.entity.Tournament;
import com.hyperion.entity.TournamentParticipant;
import com.hyperion.entity.User;
import com.hyperion.enums.Status;
import com.hyperion.exception.TournamentNotFoundException;
import com.hyperion.repository.TournamentParticipantRepository;
import com.hyperion.repository.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TournamentParticipantService {

    private final TournamentRepository tournamentRepository;
    private final TournamentParticipantRepository participantRepository;

    @Transactional
    public TournamentParticipantResponseDto register(Long tournamentId, User player) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournament not found"
                ));

        if (tournament.getStatus() != Status.OPEN) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Tournament is not open for registration"
            );
        }

        if (participantRepository.existsByTournamentIdAndPlayerId(
                tournamentId, player.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Player is already registered"
            );
        }

        if (participantRepository.countByTournamentId(tournamentId)
                >= tournament.getMaxPlayers()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Tournament is full"
            );
        }

        TournamentParticipant participant = new TournamentParticipant();
        participant.setTournament(tournament);
        participant.setPlayer(player);
        participant.setJoinedAt(Instant.now());

        TournamentParticipant saved = participantRepository.save(participant);

        return new TournamentParticipantResponseDto(
                saved.getId(),
                tournament.getId(),
                player.getId(),
                saved.getJoinedAt()
        );
    }

    @Transactional
    public boolean leaveTournament(Long tournamentId, User player) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournament not found"
                ));

        if (tournament.getStatus() == Status.ONGOING
                || tournament.getStatus() == Status.COMPLETED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You cannot leave a tournament after it has started"
            );
        }

        TournamentParticipant registration =
                participantRepository.findByTournamentIdAndPlayerId(
                        tournamentId,
                        player.getId()
                ).orElse(null);

        if (registration == null) {
            return false;
        }

        participantRepository.delete(registration);
        return true;
    }

    @Transactional(readOnly = true)
    public List<TournamentRegisteredPlayerResponseDto> getRegisteredPlayers(
            Long tournamentId,
            User organizer
    ) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournament not found"
                ));

        if (!tournament.getOrganizer().getId().equals(organizer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the tournament organizer can view its registered players"
            );
        }

        return participantRepository.findByTournamentIdOrderByIdAsc(tournamentId)
                .stream()
                .map(participant -> new TournamentRegisteredPlayerResponseDto(
                        participant.getPlayer().getId(),
                        participant.getPlayer().getUsername(),
                        participant.getJoinedAt()
                ))
                .toList();
    }
    @Transactional(readOnly = true)
    public List<TournamentResponseDto> getRegisteredTournaments(User player) {
        return participantRepository
                .findByPlayer_IdOrderByJoinedAtDesc(player.getId())
                .stream()
                .map(TournamentParticipant::getTournament)
                .map(tournament -> new TournamentResponseDto(
                        tournament.getId(),
                        tournament.getOrganizer().getId(),
                        tournament.getTitle(),
                        tournament.getGame(),
                        tournament.getMaxPlayers(),
                        tournament.getFormat(),
                        tournament.getCreatedAt(),
                        tournament.getStartDate(),
                        tournament.getStatus(),
                        tournament.getWinner() == null ? null : tournament.getWinner().getUsername()
                ))
                .toList();
    }
    @Transactional(readOnly = true)
    public List<TournamentResponseDto> getOpenTournaments() {
        return tournamentRepository.findByStatus(Status.OPEN)
                .stream()
                .map(tournament -> new TournamentResponseDto(
                        tournament.getId(),
                        tournament.getOrganizer().getId(),
                        tournament.getTitle(),
                        tournament.getGame(),
                        tournament.getMaxPlayers(),
                        tournament.getFormat(),
                        tournament.getCreatedAt(),
                        tournament.getStartDate(),
                        tournament.getStatus(),
                        tournament.getWinner() == null ? null : tournament.getWinner().getUsername()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TournamentStandingResponseDto> getTournamentStandings(Long tournamentId) {
        tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new TournamentNotFoundException(
                        "Tournament with this id doesn't exist."
                ));

        List<TournamentParticipant> participants = new ArrayList<>(
                participantRepository.findByTournamentIdOrderByIdAsc(tournamentId)
        );
        participants.sort(
                Comparator.comparingInt(TournamentParticipant::getPoints).reversed()
                        .thenComparing(
                                Comparator.comparingInt(TournamentParticipant::getWins).reversed()
                        )
                        .thenComparingInt(TournamentParticipant::getLosses)
                        .thenComparing(
                                participant -> participant.getPlayer().getUsername(),
                                String.CASE_INSENSITIVE_ORDER
                        )
        );

        List<TournamentStandingResponseDto> standings = new ArrayList<>();
        int previousPoints = Integer.MIN_VALUE;
        int currentRank = 0;

        for (int index = 0; index < participants.size(); index++) {
            TournamentParticipant participant = participants.get(index);

            if (participant.getPoints() != previousPoints) {
                currentRank = index + 1;
                previousPoints = participant.getPoints();
            }

            standings.add(new TournamentStandingResponseDto(
                    currentRank,
                    participant.getPlayer().getId(),
                    participant.getPlayer().getUsername(),
                    participant.getMatchesPlayed(),
                    participant.getWins(),
                    participant.getDraws(),
                    participant.getLosses(),
                    participant.getPoints()
            ));
        }

        return standings;
    }
    @Transactional(readOnly = true)
    public TournamentResponseDto getTournament(Long id) {
        Tournament tournament = tournamentRepository.findById(id)
                .orElseThrow(() -> new TournamentNotFoundException(
                        "Tournament with this id doesn't exist."
                ));

        return new TournamentResponseDto(
                tournament.getId(),
                tournament.getOrganizer().getId(),
                tournament.getTitle(),
                tournament.getGame(),
                tournament.getMaxPlayers(),
                tournament.getFormat(),
                tournament.getCreatedAt(),
                tournament.getStartDate(),
                tournament.getStatus(),
                tournament.getWinner() == null ? null : tournament.getWinner().getUsername()
        );
    }
}




