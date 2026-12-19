package com.relieflink.repository;

import com.relieflink.entity.User;
import com.relieflink.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<User> findByVerificationToken(String verificationToken);
    List<User> findByRole(Role role);
    List<User> findByAssignedCoordinatorCoordinatorId(Long coordinatorId);
}
