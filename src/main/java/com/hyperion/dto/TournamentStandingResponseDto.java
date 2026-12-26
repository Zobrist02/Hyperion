package com.hyperion.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TournamentStandingResponseDto {
    private int rank;
    private Long playerId;
    private String username;
    private int matchesPlayed;
    private int wins;
    private int draws;
    private int losses;
    private int points;
}