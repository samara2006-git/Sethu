package com.relieflink.repository;

import com.relieflink.entity.CommunityRequest;
import com.relieflink.entity.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface CommunityRequestRepository extends JpaRepository<CommunityRequest, Long> {

    List<CommunityRequest> findByUserUserIdOrderBySubmissionDateDesc(Long userId);

    List<CommunityRequest> findByAssignedCoordinatorCoordinatorIdOrderBySubmissionDateDesc(Long coordinatorId);

    List<CommunityRequest> findByStatusOrderBySubmissionDateDesc(RequestStatus status);

    List<CommunityRequest> findByStatusInOrderBySubmissionDateDesc(List<RequestStatus> statuses);

    @Query("SELECT r FROM CommunityRequest r " +
           "LEFT JOIN r.aidNeed n " +
           "WHERE r.status IN :statuses " +
           "AND (r.escalationStatus IS NULL OR UPPER(r.escalationStatus) <> 'REJECTED') " +
           "AND (n IS NULL OR n.approvalStatus = com.relieflink.entity.enums.AidNeedStatus.PENDING) " +
           "ORDER BY COALESCE(r.verifiedAt, r.submissionDate) DESC")
    List<CommunityRequest> findVerifiedRequestsForMainCoordinator(@Param("statuses") List<RequestStatus> statuses);

    @Query("SELECT r FROM CommunityRequest r WHERE r.submissionDate >= :since " +
           "AND LOWER(r.resourceType) = LOWER(:resourceType) " +
           "AND r.status <> :excludedStatus")
    List<CommunityRequest> findRecentMatchingResourceType(@Param("since") LocalDateTime since,
                                                          @Param("resourceType") String resourceType,
                                                          @Param("excludedStatus") RequestStatus excludedStatus);
}
