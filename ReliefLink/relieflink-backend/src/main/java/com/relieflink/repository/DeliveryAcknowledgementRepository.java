package com.relieflink.repository;

import com.relieflink.entity.DeliveryAcknowledgement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeliveryAcknowledgementRepository extends JpaRepository<DeliveryAcknowledgement, Long> {
    Optional<DeliveryAcknowledgement> findByDispatchTaskTaskId(Long taskId);
    List<DeliveryAcknowledgement> findAllByOrderByAcknowledgedAtDesc();
}
