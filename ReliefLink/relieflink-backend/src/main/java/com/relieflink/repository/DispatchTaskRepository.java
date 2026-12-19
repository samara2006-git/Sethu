package com.relieflink.repository;

import com.relieflink.entity.DispatchTask;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DispatchTaskRepository extends JpaRepository<DispatchTask, Long> {
    List<DispatchTask> findByVolunteerVolunteerIdOrderByAssignedAtDesc(Long volunteerId);
    List<DispatchTask> findAllByOrderByAssignedAtDesc();
    List<DispatchTask> findByAllocationAidNeedFieldCoordinatorCoordinatorIdOrderByAssignedAtDesc(Long coordinatorId);
}
