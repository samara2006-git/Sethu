package com.relieflink.repository;

import com.relieflink.entity.Volunteer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface VolunteerRepository extends JpaRepository<Volunteer, Long> {
    Optional<Volunteer> findByUserUserId(Long userId);
    List<Volunteer> findByAvailabilityStatusIgnoreCase(String availabilityStatus);
}
