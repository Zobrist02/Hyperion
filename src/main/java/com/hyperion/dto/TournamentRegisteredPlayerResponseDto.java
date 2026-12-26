package com.hyperion.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class TournamentRegisteredPlayerResponseDto {
    private Long playerId;
    private String username;
    private Instant joinedAt;
}
