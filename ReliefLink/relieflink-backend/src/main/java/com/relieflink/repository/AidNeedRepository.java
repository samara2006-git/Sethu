package com.relieflink.repository;

import com.relieflink.entity.AidNeed;
import com.relieflink.entity.enums.AidNeedStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AidNeedRepository extends JpaRepository<AidNeed, Long> {
    List<AidNeed> findAllByOrderByPriorityScoreDescCreatedAtDesc();
    List<AidNeed> findByApprovalStatusOrderByPriorityScoreDesc(AidNeedStatus status);
    List<AidNeed> findByApprovalStatusInOrderByPriorityScoreDescCreatedAtDesc(List<AidNeedStatus> statuses);

    @Query("SELECT a FROM AidNeed a WHERE a.approvalStatus IN :statuses " +
           "AND a.allocatedQuantity < a.totalQuantityRequired " +
           "ORDER BY a.priorityScore DESC, a.createdAt DESC")
    List<AidNeed> findEligibleForAllocation(@Param("statuses") List<AidNeedStatus> statuses);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM AidNeed a WHERE a.needId = :needId")
    Optional<AidNeed> findByIdForUpdate(@Param("needId") Long needId);

    boolean existsBySourceRequestId(Long sourceRequestId);

    Optional<AidNeed> findBySourceRequestId(Long sourceRequestId);
}
