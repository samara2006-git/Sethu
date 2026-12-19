package com.relieflink.repository;

import com.relieflink.entity.MainCoordinator;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface MainCoordinatorRepository extends JpaRepository<MainCoordinator, Long> {
    Optional<MainCoordinator> findByUserUserId(Long userId);
}
