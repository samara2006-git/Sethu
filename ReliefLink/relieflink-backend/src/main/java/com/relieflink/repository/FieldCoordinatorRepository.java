package com.relieflink.repository;

import com.relieflink.entity.FieldCoordinator;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FieldCoordinatorRepository extends JpaRepository<FieldCoordinator, Long> {
    Optional<FieldCoordinator> findByUserUserId(Long userId);
    Optional<FieldCoordinator> findByAssignedAreaIgnoreCase(String assignedArea);
    List<FieldCoordinator> findByActiveTrue();
    List<FieldCoordinator> findByMainCoordinatorMainCoordinatorId(Long mainCoordinatorId);
}
