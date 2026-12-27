package com.hyperion.controller;

import com.hyperion.dto.TournamentParticipantResponseDto;
import com.hyperion.dto.TournamentResponseDto;
import com.hyperion.dto.TournamentRegisteredPlayerResponseDto;
import com.hyperion.dto.TournamentStandingResponseDto;
import com.hyperion.entity.User;
import com.hyperion.service.TournamentParticipantService;
import com.hyperion.service.TournamentService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tournament")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class TournamentParticipantController {

    private final TournamentParticipantService participantService;

    private final TournamentService tournamentService;

    @PreAuthorize("hasRole('PLAYER')")
    @PostMapping("/{id}/register")
    public ResponseEntity<TournamentParticipantResponseDto> registerTournament(
            @PathVariable Long id,
            @AuthenticationPrincipal User player
    ) {
        TournamentParticipantResponseDto response =
                participantService.register(id, player);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("hasRole('PLAYER')")
    @DeleteMapping("/{id}/register")
    public ResponseEntity<Void> leaveTournament(
            @PathVariable Long id,
            @AuthenticationPrincipal User player
    ) {
        boolean removed = participantService.leaveTournament(id, player);

        return removed
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }

    @GetMapping("/open")
    public ResponseEntity<List<TournamentResponseDto>> getOpenTournaments() {
        return ResponseEntity.ok(participantService.getOpenTournaments());
    }

    @PreAuthorize("hasRole('PLAYER')")
    @GetMapping("/registered")
    public ResponseEntity<List<TournamentResponseDto>> getRegisteredTournaments(
            @AuthenticationPrincipal User player
    ) {
        return ResponseEntity.ok(
                participantService.getRegisteredTournaments(player)
        );
    }
    @PreAuthorize("hasRole('ORGANIZER')")
    @GetMapping("/{id}/participants")
    public ResponseEntity<List<TournamentRegisteredPlayerResponseDto>> getRegisteredPlayers(
            @PathVariable Long id,
            @AuthenticationPrincipal User organizer
    ) {
        return ResponseEntity.ok(
                participantService.getRegisteredPlayers(id, organizer)
        );
    }

    @GetMapping("/{id}/standings")
    public ResponseEntity<List<TournamentStandingResponseDto>> getTournamentStandings(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                participantService.getTournamentStandings(id)
        );
    }
    @GetMapping("/{id}")
    public ResponseEntity<TournamentResponseDto> getTournament(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(participantService.getTournament(id));
    }
}


