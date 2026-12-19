package com.relieflink.repository;

import com.relieflink.entity.Allocation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AllocationRepository extends JpaRepository<Allocation, Long> {
    List<Allocation> findAllByOrderByAllocationDateDesc();
    List<Allocation> findByResourceOfferOrganizationOrganizationIdOrderByAllocationDateDesc(Long organizationId);
    List<Allocation> findByAidNeedFieldCoordinatorCoordinatorIdOrderByAllocationDateDesc(Long coordinatorId);
}
