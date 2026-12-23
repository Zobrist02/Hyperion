package com.hyperion.dto;

import com.hyperion.enums.Format;
import com.hyperion.enums.Status;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class TournamentEditDto {

    @NotBlank
    @Size(max = 100)
    private String title;

    @NotBlank
    @Size(max = 100)
    private String game;

    @NotNull
    @Positive
    private Integer maxPlayers;

    @NotNull
    private Format format;

    @NotNull
    @Future
    private LocalDateTime startDate;
}