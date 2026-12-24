package com.hyperion.entity;

import com.hyperion.enums.FinalMatchResult;
import com.hyperion.enums.MatchStatus;
import com.hyperion.enums.PlayerResult;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "matches")
@Getter
@Setter
@NoArgsConstructor
public class TournamentMatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournament tournament;

    @Column(name = "round_number", nullable = false)
    private int roundNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "player1_id", nullable = false)
    private User player1;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "player2_id", nullable = false)
    private User player2;

    @Enumerated(EnumType.STRING)
    @Column(name = "player1_result")
    private PlayerResult player1Result;

    @Enumerated(EnumType.STRING)
    @Column(name = "player2_result")
    private PlayerResult player2Result;

    @Enumerated(EnumType.STRING)
    @Column(name = "final_result")
    private FinalMatchResult finalResult;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MatchStatus status;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

}