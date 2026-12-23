package com.hyperion.controller;

import com.hyperion.dto.TournamentCreateDto;
import com.hyperion.dto.TournamentEditDto;
import com.hyperion.dto.TournamentResponseDto;
import com.hyperion.entity.User;
import com.hyperion.service.TournamentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tournament")
@RequiredArgsConstructor
public class TournamentController {

    private final TournamentService tournamentService;

    @PostMapping
    public ResponseEntity<TournamentResponseDto> createTournament(
            @Valid @RequestBody TournamentCreateDto request,
            @AuthenticationPrincipal User organizer
    ) {
        TournamentResponseDto response =
                tournamentService.createTournament(request, organizer);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TournamentResponseDto> editTournament(@PathVariable Long id, @Valid @RequestBody TournamentEditDto request, @AuthenticationPrincipal User organizer){

        TournamentResponseDto response = tournamentService.editTournament(request, organizer, id);

        return ResponseEntity.status(HttpStatus.OK).body(response);

    }

    @GetMapping
    public ResponseEntity<List<TournamentResponseDto>> getOrganizerTournaments(
            @AuthenticationPrincipal User organizer
    ) {
        return ResponseEntity.ok(
                tournamentService.getOrganizerTournaments(organizer)
        );
    }
}