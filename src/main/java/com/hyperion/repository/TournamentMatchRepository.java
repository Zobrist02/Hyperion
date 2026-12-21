package com.hyperion.repository;

import com.hyperion.entity.TournamentMatch;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TournamentMatchRepository extends JpaRepository<TournamentMatch, Long> {
}