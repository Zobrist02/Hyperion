package com.hyperion.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class TournamentParticipantResponseDto {
    private Long id;
    private Long tournamentId;
    private Long playerId;
    private Instant joinedAt;
}