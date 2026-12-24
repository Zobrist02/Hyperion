package com.hyperion.service;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class TournamentScheduler {

    private final TournamentService tournamentService;

    @Scheduled(fixedDelayString = "${tournament.start-check-interval:30000}")
    public void startDueTournaments() {
        tournamentService.startDueTournaments();
    }
}