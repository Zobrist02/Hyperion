package com.hyperion.dto;

import com.hyperion.entity.TournamentMatch;
import com.hyperion.enums.FinalMatchResult;
import com.hyperion.enums.MatchStatus;
import com.hyperion.enums.PlayerResult;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MatchResponseDto {

    private Long id;
    private Long tournamentId;
    private int roundNumber;
    private Long player1Id;
    private Long player2Id;
    private PlayerResult player1Result;
    private PlayerResult player2Result;
    private FinalMatchResult finalResult;
    private MatchStatus status;

    public MatchResponseDto(TournamentMatch match) {
        this.id = match.getId();
        this.tournamentId = match.getTournament().getId();
        this.roundNumber = match.getRoundNumber();
        this.player1Id = match.getPlayer1().getId();
        this.player2Id = match.getPlayer2().getId();
        this.player1Result = match.getPlayer1Result();
        this.player2Result = match.getPlayer2Result();
        this.finalResult = match.getFinalResult();
        this.status = match.getStatus();
    }
}
