package com.hyperion.repository;

import com.hyperion.entity.Tournament;
import com.hyperion.enums.Status;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TournamentRepository extends JpaRepository<Tournament, Long> {

    List<Tournament> findByStatus(Status status);

    Optional<Tournament> findById(Long id);

    List<Tournament> findByOrganizer_Id(Long organizerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
       select t from Tournament t
       where t.status = :status
         and t.startDate <= :now
       """)
    List<Tournament> findDueTournamentsForUpdate(
            @Param("status") Status status,
            @Param("now") LocalDateTime now
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Tournament t where t.id = :id")
    Optional<Tournament> findByIdForUpdate(@Param("id") Long id);
}
