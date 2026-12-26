package com.hyperion.dto;

import com.hyperion.enums.Format;
import com.hyperion.enums.Status;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class TournamentResponseDto {

    private Long id;
    private Long organizerId;
    private String title;
    private String game;
    private int maxPlayers;
    private Format format;
    private LocalDateTime createdAt;
    private LocalDateTime startDate;
    private Status status;
    private String winnerUsername;
}
