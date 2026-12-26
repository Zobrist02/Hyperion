package com.hyperion.service;

import com.hyperion.dto.TournamentCreateDto;
import com.hyperion.dto.TournamentEditDto;
import com.hyperion.dto.TournamentResponseDto;
import com.hyperion.entity.Tournament;
import com.hyperion.entity.TournamentParticipant;
import com.hyperion.entity.User;
import com.hyperion.enums.Status;
import com.hyperion.exception.TournamentEditException;
import com.hyperion.exception.TournamentNotFoundException;
import com.hyperion.repository.TournamentParticipantRepository;
import com.hyperion.repository.TournamentRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TournamentService {

    private final TournamentRepository tournamentRepository;

    private final TournamentParticipantRepository participantRepository;

    private final MatchService matchService;


    @Transactional
    public TournamentResponseDto createTournament(
            TournamentCreateDto request,
            User organizer
    ) {
        Tournament tournament = new Tournament();
        tournament.setOrganizer(organizer);
        tournament.setTitle(request.getTitle().trim());
        tournament.setGame(request.getGame().trim());
        tournament.setMaxPlayers(request.getMaxPlayers());
        tournament.setFormat(request.getFormat());
        tournament.setCreatedAt(LocalDateTime.now());
        tournament.setStartDate(request.getStartDate());
        tournament.setStatus(Status.OPEN);

        Tournament saved = tournamentRepository.save(tournament);

        return new TournamentResponseDto(
                saved.getId(),
                saved.getOrganizer().getId(),
                saved.getTitle(),
                saved.getGame(),
                saved.getMaxPlayers(),
                saved.getFormat(),
                saved.getCreatedAt(),
                saved.getStartDate(),
                saved.getStatus(),
                saved.getWinner() == null ? null : saved.getWinner().getUsername()
        );
    }

    @Transactional
    public TournamentResponseDto editTournament(@Valid TournamentEditDto request, User organizer, Long id) {

        Tournament tournament = tournamentRepository.findById(id).orElse(null);

        if (tournament == null){
            throw new TournamentNotFoundException("Tournament with this id doesn't exist.");
        }

        if(!organizer.getId().equals(tournament.getOrganizer().getId())){
            throw new AccessDeniedException("You do not have access to this tournament. ");
        }

        if (tournament.getStatus() == Status.ONGOING || tournament.getStatus() == Status.COMPLETED){
            throw new TournamentEditException("An ongoing or completed tournament cannot be edited.");
        }

        tournament.setTitle(request.getTitle());
        tournament.setGame(request.getGame());
        tournament.setMaxPlayers(request.getMaxPlayers());
        tournament.setStartDate(request.getStartDate());
        tournament.setFormat(request.getFormat());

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

    @Transactional(readOnly = true)
    public List<TournamentResponseDto> getOrganizerTournaments(User organizer) {
        return tournamentRepository.findByOrganizer_Id(organizer.getId())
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

    @Transactional
    public void startDueTournaments() {
        List<Tournament> dueTournaments =
                tournamentRepository.findDueTournamentsForUpdate(
                        Status.OPEN,
                        LocalDateTime.now()
                );

        for (Tournament tournament : dueTournaments) {
            List<TournamentParticipant> registrations =
                    participantRepository
                            .findByTournamentIdOrderByIdAsc(tournament.getId());

            if (registrations.size() < 2) {
                tournament.setStatus(Status.CANCELLED);
                continue;
            }

            List<User> players = registrations.stream()
                    .map(TournamentParticipant::getPlayer)
                    .toList();

            matchService.createRoundRobinMatches(tournament, players);
            tournament.setStatus(Status.ONGOING);
        }
    }

    @Transactional
    public TournamentResponseDto startTournament(Long id, User organizer) {
        Tournament tournament = tournamentRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new TournamentNotFoundException(
                        "Tournament with this id doesn't exist."
                ));

        if (!organizer.getId().equals(tournament.getOrganizer().getId())) {
            throw new AccessDeniedException(
                    "You do not have access to this tournament."
            );
        }

        if (tournament.getStatus() != Status.OPEN) {
            throw new TournamentEditException(
                    "Only an open tournament can be started."
            );
        }

        if (!beginTournament(tournament)) {
            throw new TournamentEditException(
                    "At least two registered players are required to start."
            );
        }

        return toResponseDto(tournament);
    }

    private boolean beginTournament(Tournament tournament) {
        List<TournamentParticipant> registrations =
                participantRepository.findByTournamentIdOrderByIdAsc(
                        tournament.getId()
                );

        if (registrations.size() < 2) {
            return false;
        }

        List<User> players = registrations.stream()
                .map(TournamentParticipant::getPlayer)
                .toList();

        matchService.createRoundRobinMatches(tournament, players);
        tournament.setStatus(Status.ONGOING);

        return true;
    }

    private TournamentResponseDto toResponseDto(Tournament tournament) {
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
