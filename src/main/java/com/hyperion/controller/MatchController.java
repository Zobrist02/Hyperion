package com.hyperion.controller;

import com.hyperion.dto.MatchFinalResultRequestDto;
import com.hyperion.dto.MatchResponseDto;
import com.hyperion.dto.MatchResultRequestDto;
import com.hyperion.entity.User;
import com.hyperion.service.MatchService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/matches")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class MatchController {

    private final MatchService matchService;

    @PreAuthorize("hasRole('PLAYER')")
    @GetMapping
    public ResponseEntity<List<MatchResponseDto>> getMyMatches(
            @AuthenticationPrincipal User player
    ) {
        List<MatchResponseDto> matches =
                matchService.getMatchesForPlayer(player);

        return ResponseEntity.ok(matches);
    }

    @PreAuthorize("hasRole('PLAYER')")
    @PutMapping("/{matchId}/result")
    public ResponseEntity<MatchResponseDto> updateMyResult(
            @PathVariable Long matchId,
            @Valid @RequestBody MatchResultRequestDto request,
            @AuthenticationPrincipal User player
    ) {
        MatchResponseDto response = matchService.updatePlayerResult(
                matchId,
                request.getResult(),
                player
        );

        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasRole('ORGANIZER')")
    @GetMapping("/organizer/conflicts")
    public ResponseEntity<List<MatchResponseDto>> getOrganizerConflicts(
            @AuthenticationPrincipal User organizer
    ) {
        return ResponseEntity.ok(
                matchService.getConflictingMatchesForOrganizer(organizer)
        );
    }
    @PreAuthorize("hasRole('ORGANIZER')")
    @PutMapping("/{matchId}/final-result")
    public ResponseEntity<MatchResponseDto> resolveConflictingMatch(
            @PathVariable Long matchId,
            @Valid @RequestBody MatchFinalResultRequestDto request,
            @AuthenticationPrincipal User organizer
    ) {
        MatchResponseDto response = matchService.resolveConflictingMatch(
                matchId,
                request.getFinalResult(),
                organizer
        );

        return ResponseEntity.ok(response);
    }
}