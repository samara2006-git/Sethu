package com.relieflink.service.impl;

import com.relieflink.dto.*;
import com.relieflink.entity.*;
import com.relieflink.entity.enums.*;
import com.relieflink.exception.BusinessRuleException;
import com.relieflink.exception.ResourceNotFoundException;
import com.relieflink.repository.*;
import com.relieflink.service.CoordinationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class CoordinationServiceImpl implements CoordinationService {

    private final FieldCoordinatorRepository fieldCoordinatorRepository;
    private final MainCoordinatorRepository mainCoordinatorRepository;
    private final UserRepository userRepository;
    private final CommunityRequestRepository requestRepository;
    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository offerRepository;
    private final AllocationRepository allocationRepository;
    private final OrganizationRepository organizationRepository;
    private final VolunteerRepository volunteerRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final RescueVehicleRepository rescueVehicleRepository;
    private final CommunityRequestServiceImpl requestMapper;
    private final ResourceOfferServiceImpl offerMapper;

    public CoordinationServiceImpl(FieldCoordinatorRepository fieldCoordinatorRepository,
                                   MainCoordinatorRepository mainCoordinatorRepository,
                                   UserRepository userRepository,
                                   CommunityRequestRepository requestRepository,
                                   AidNeedRepository aidNeedRepository,
                                   ResourceOfferRepository offerRepository,
                                   AllocationRepository allocationRepository,
                                   OrganizationRepository organizationRepository,
                                   VolunteerRepository volunteerRepository,
                                   DispatchTaskRepository dispatchTaskRepository,
                                   RescueVehicleRepository rescueVehicleRepository,
                                   CommunityRequestServiceImpl requestMapper,
                                   ResourceOfferServiceImpl offerMapper) {
        this.fieldCoordinatorRepository = fieldCoordinatorRepository;
        this.mainCoordinatorRepository = mainCoordinatorRepository;
        this.userRepository = userRepository;
        this.requestRepository = requestRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.offerRepository = offerRepository;
        this.allocationRepository = allocationRepository;
        this.organizationRepository = organizationRepository;
        this.volunteerRepository = volunteerRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.rescueVehicleRepository = rescueVehicleRepository;
        this.requestMapper = requestMapper;
        this.offerMapper = offerMapper;
    }

    private List<ResourceOffer> fetchActiveOffers() {
        return offerRepository.findAvailableActiveOffers(
                LocalDate.now(),
                List.of(ResourceStatus.AVAILABLE, ResourceStatus.PARTIALLY_ALLOCATED, ResourceStatus.PARTIALLY_RESERVED),
                VerificationStatus.APPROVED);
    }

    @Override
    public Map<String, Object> getFieldCoordinatorDashboard(String email) {
        FieldCoordinator fc = getFieldCoordinator(email);
        List<CommunityRequest> requests = requestRepository.findByAssignedCoordinatorCoordinatorIdOrderBySubmissionDateDesc(fc.getCoordinatorId());
        List<User> users = userRepository.findByAssignedCoordinatorCoordinatorId(fc.getCoordinatorId());

        Map<String, Object> data = new HashMap<>();
        data.put("assignedArea", fc.getAssignedArea());
        data.put("officeLocation", fc.getOfficeLocation());
        data.put("totalCommunityUsers", users.size());
        data.put("pendingRequests", requests.stream().filter(r -> r.getStatus() == RequestStatus.PENDING || r.getStatus() == RequestStatus.UNDER_REVIEW).count());
        data.put("verifiedRequests", requests.stream().filter(r -> r.getStatus() == RequestStatus.VERIFIED || r.getStatus() == RequestStatus.VERIFIED_AND_ESCALATED || r.getStatus() == RequestStatus.APPROVED).count());
        data.put("escalatedRequests", requests.stream().filter(r -> r.getStatus() == RequestStatus.ESCALATED || r.getStatus() == RequestStatus.VERIFIED_AND_ESCALATED).count());
        data.put("rejectedRequests", requests.stream().filter(r -> r.getStatus() == RequestStatus.REJECTED).count());
        return data;
    }

    @Override
    public List<UserSummaryDto> getFieldCoordinatorUsers(String email) {
        FieldCoordinator fc = getFieldCoordinator(email);
        return userRepository.findByAssignedCoordinatorCoordinatorId(fc.getCoordinatorId()).stream().map(u -> {
            UserSummaryDto dto = new UserSummaryDto();
            dto.setUserId(u.getUserId());
            dto.setFullName(u.getFullName());
            dto.setEmail(u.getEmail());
            dto.setPhone(u.getPhone());
            dto.setRole(u.getRole().name());
            dto.setArea(u.getArea());
            dto.setEmailVerified(u.isEmailVerified());
            dto.setCreatedAt(u.getCreatedAt());
            return dto;
        }).toList();
    }

    @Override
    public List<CommunityRequestDto> getFieldCoordinatorRequests(String email) {
        FieldCoordinator fc = getFieldCoordinator(email);
        return requestRepository.findByAssignedCoordinatorCoordinatorIdOrderBySubmissionDateDesc(fc.getCoordinatorId())
                .stream().map(requestMapper::toDto).toList();
    }

    @Override
    public List<ResourceOfferDto> getFieldCoordinatorAvailableResources() {
        return fetchActiveOffers().stream()
                .map(offerMapper::toOfferDto)
                .toList();
    }

    @Override
    @Transactional
    public AidNeedDto escalateRequests(String email, EscalationRequestDto dto) {
        FieldCoordinator fc = getFieldCoordinator(email);
        List<CommunityRequest> requests = requestRepository.findAllById(dto.getRequestIds());
        if (requests.isEmpty()) {
            throw new BusinessRuleException("Select at least one verified community request to escalate.");
        }

        for (CommunityRequest req : requests) {
            if (!req.getAssignedCoordinator().getCoordinatorId().equals(fc.getCoordinatorId())) {
                throw new BusinessRuleException("Cannot escalate requests outside your assigned area.");
            }
            if (req.getStatus() != RequestStatus.VERIFIED && req.getStatus() != RequestStatus.VERIFIED_AND_ESCALATED) {
                throw new BusinessRuleException("Request #" + req.getRequestId() + " must be VERIFIED before escalation.");
            }
            if (req.getAidNeed() != null) {
                throw new BusinessRuleException("Request #" + req.getRequestId() + " is already linked to Aid Need #" + req.getAidNeed().getNeedId() + ".");
            }
        }

        UrgencyLevel highestUrgency = requests.stream()
                .map(CommunityRequest::getUrgency)
                .min(Comparator.comparingInt(this::urgencyRank))
                .orElse(UrgencyLevel.MEDIUM);

        int totalQty = requests.stream().mapToInt(CommunityRequest::getRequiredQuantity).sum();
        int totalAffected = requests.stream().mapToInt(CommunityRequest::getAffectedPeople).sum();
        String primaryResource = requests.get(0).getResourceType();

        int availableStock = fetchActiveOffers().stream()
                .filter(o -> o.getResourceType().equalsIgnoreCase(primaryResource))
                .mapToInt(ResourceOffer::getAvailableQuantity)
                .sum();

        int priorityScore = computePriorityScore(highestUrgency, totalAffected, totalQty, availableStock);
        UrgencyLevel priorityLevel = scoreToLevel(priorityScore);

        AidNeed need = new AidNeed();
        need.setMainCoordinator(fc.getMainCoordinator());
        need.setFieldCoordinator(fc);
        need.setNeedDescription(dto.getConsolidatedDescription() != null && !dto.getConsolidatedDescription().isBlank()
                ? dto.getConsolidatedDescription().trim()
                : requests.get(0).getDescription());
        need.setResourceType(primaryResource);
        need.setLocation(fc.getAssignedArea());
        need.setUrgency(highestUrgency);
        need.setPriorityLevel(priorityLevel);
        need.setPriorityScore(priorityScore);
        need.setAffectedPeople(totalAffected);
        need.setTotalQuantityRequired(totalQty);
        need.setAllocatedQuantity(0);
        need.setApprovalStatus(AidNeedStatus.PENDING);
        need.setCoordinatorRemarks(dto.getRemarks());

        AidNeed savedNeed = aidNeedRepository.save(need);

        LocalDateTime now = LocalDateTime.now();
        for (CommunityRequest req : requests) {
            req.setStatus(RequestStatus.ESCALATED);
            req.setEscalationStatus("ESCALATED");
            req.setAidNeed(savedNeed);
            if (req.getEscalatedAt() == null) {
                req.setEscalatedAt(now);
            }
            requestRepository.save(req);
        }

        return toAidNeedDto(savedNeed);
    }

    @Override
    public Map<String, Object> getMainCoordinatorDashboard(String email) {
        List<FieldCoordinator> fcs = fieldCoordinatorRepository.findAll();
        List<AidNeed> needs = aidNeedRepository.findAllByOrderByPriorityScoreDescCreatedAtDesc();
        List<ResourceOffer> availableOffers = fetchActiveOffers();
        List<Allocation> allocations = allocationRepository.findAllByOrderByAllocationDateDesc();

        long pendingAidNeeds = needs.stream().filter(n -> n.getApprovalStatus() == AidNeedStatus.PENDING).count();
        long unlinkedEscalatedRequests = requestRepository.findVerifiedRequestsForMainCoordinator(
                        List.of(RequestStatus.VERIFIED, RequestStatus.VERIFIED_AND_ESCALATED, RequestStatus.ESCALATED))
                .stream()
                .filter(r -> r.getAidNeed() == null)
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalFieldCoordinators", fcs.size());
        stats.put("totalAffectedAreas", fcs.stream().map(FieldCoordinator::getAssignedArea).distinct().count());
        stats.put("pendingEscalations", pendingAidNeeds + unlinkedEscalatedRequests);
        stats.put("pendingAidNeeds", pendingAidNeeds);
        stats.put("pendingEscalatedRequests", unlinkedEscalatedRequests);
        stats.put("criticalEmergencies", needs.stream().filter(n -> n.getPriorityLevel() == UrgencyLevel.CRITICAL && n.getApprovalStatus() != AidNeedStatus.REJECTED).count());
        stats.put("highPriorityEmergencies", needs.stream().filter(n -> n.getPriorityLevel() == UrgencyLevel.HIGH && n.getApprovalStatus() != AidNeedStatus.REJECTED).count());
        stats.put("availableResourceOffers", availableOffers.size());
        stats.put("approvedAidNeeds", needs.stream().filter(n ->
                n.getApprovalStatus() == AidNeedStatus.APPROVED
                || n.getApprovalStatus() == AidNeedStatus.PARTIALLY_ALLOCATED
                || n.getApprovalStatus() == AidNeedStatus.FULLY_ALLOCATED).count());
        stats.put("totalAllocations", allocations.size());
        return stats;
    }

    @Override
    public List<FieldCoordinatorSummaryDto> getAllFieldCoordinators() {
        return fieldCoordinatorRepository.findAll().stream().map(fc -> {
            FieldCoordinatorSummaryDto dto = new FieldCoordinatorSummaryDto();
            dto.setCoordinatorId(fc.getCoordinatorId());
            dto.setUserId(fc.getUser().getUserId());
            dto.setFullName(fc.getUser().getFullName());
            dto.setEmail(fc.getUser().getEmail());
            dto.setPhone(fc.getUser().getPhone());
            dto.setAssignedArea(fc.getAssignedArea());
            dto.setOfficeLocation(fc.getOfficeLocation());
            dto.setActive(fc.isActive());
            dto.setCommunityUserCount(userRepository.findByAssignedCoordinatorCoordinatorId(fc.getCoordinatorId()).size());
            List<CommunityRequest> reqs = requestRepository.findByAssignedCoordinatorCoordinatorIdOrderBySubmissionDateDesc(fc.getCoordinatorId());
            dto.setPendingRequests(reqs.stream().filter(r -> r.getStatus() == RequestStatus.PENDING || r.getStatus() == RequestStatus.UNDER_REVIEW).count());
            dto.setVerifiedRequests(reqs.stream().filter(r -> r.getStatus() == RequestStatus.VERIFIED || r.getStatus() == RequestStatus.VERIFIED_AND_ESCALATED || r.getStatus() == RequestStatus.APPROVED).count());
            dto.setEscalatedRequests(reqs.stream().filter(r -> r.getStatus() == RequestStatus.ESCALATED || r.getStatus() == RequestStatus.VERIFIED_AND_ESCALATED).count());
            return dto;
        }).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommunityRequestDto> getEscalatedRequests() {
        return getVerifiedRequests();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommunityRequestDto> getVerifiedRequests() {
        return requestRepository.findVerifiedRequestsForMainCoordinator(
                        List.of(RequestStatus.VERIFIED, RequestStatus.VERIFIED_AND_ESCALATED, RequestStatus.ESCALATED))
                .stream()
                .map(requestMapper::toDto)
                .toList();
    }

    @Override
    public List<AidNeedDto> getAllAidNeeds() {
        return aidNeedRepository.findAllByOrderByPriorityScoreDescCreatedAtDesc().stream()
                .map(this::toAidNeedDto).toList();
    }

    @Override
    public List<AidNeedDto> getApprovedAidNeeds() {
        List<AidNeedStatus> eligibleStatuses = List.of(AidNeedStatus.APPROVED, AidNeedStatus.PARTIALLY_ALLOCATED);
        return aidNeedRepository.findEligibleForAllocation(eligibleStatuses).stream()
                .map(this::toAidNeedDto).toList();
    }

    @Override
    public AidNeedDto getAidNeedById(Long needId) {
        AidNeed need = aidNeedRepository.findById(needId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid Need not found."));
        return toAidNeedDto(need);
    }

    @Override
    public List<ResourceOfferDto> getMainCoordinatorResources(String resourceType, Long organizationId, Boolean onlyAvailable) {
        List<ResourceOffer> offers = Boolean.TRUE.equals(onlyAvailable)
                ? fetchActiveOffers()
                : offerRepository.findAll();

        return offers.stream()
                .filter(o -> o.getOrganization().getVerificationStatus() == VerificationStatus.APPROVED)
                .filter(o -> resourceType == null || resourceType.isBlank() || o.getResourceType().equalsIgnoreCase(resourceType))
                .filter(o -> organizationId == null || o.getOrganization().getOrganizationId().equals(organizationId))
                .map(offerMapper::toOfferDto)
                .toList();
    }

    @Override
    @Transactional
    public AidNeedDto approveOrRejectAidNeed(String email, Long needId, boolean approve, String remarks) {
        AidNeed need = aidNeedRepository.findById(needId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid Need not found."));
        need.setApprovalStatus(approve ? AidNeedStatus.APPROVED : AidNeedStatus.REJECTED);
        need.setCoordinatorRemarks(remarks);
        need.setApprovalDate(LocalDateTime.now());
        AidNeed saved = aidNeedRepository.save(need);

        // Keep linked Community Requests synchronized with Main Coordinator decision
        for (CommunityRequest req : saved.getCommunityRequests()) {
            if (approve) {
                req.setStatus(RequestStatus.APPROVED);
                req.setEscalationStatus("APPROVED");
            } else {
                req.setStatus(RequestStatus.REJECTED);
                req.setEscalationStatus("REJECTED");
                req.setRejectionReason(remarks != null && !remarks.isBlank() ? remarks.trim() : "Rejected by Main Coordinator.");
            }
            requestRepository.save(req);
        }
        return toAidNeedDto(saved);
    }

    @Override
    @Transactional
    public AidNeedDto approveOrRejectRequest(String email, Long requestId, boolean approve, String remarks) {
        CommunityRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Community request not found."));

        if (req.getStatus() == RequestStatus.REJECTED) {
            throw new BusinessRuleException("Request #" + requestId + " has already been rejected.");
        }
        if (req.getStatus() == RequestStatus.APPROVED && approve) {
            throw new BusinessRuleException("Request #" + requestId + " is already approved.");
        }
        if (approve && req.getStatus() != RequestStatus.VERIFIED
                && req.getStatus() != RequestStatus.VERIFIED_AND_ESCALATED
                && req.getStatus() != RequestStatus.ESCALATED) {
            throw new BusinessRuleException("Only VERIFIED community requests can be approved into an Aid Need.");
        }

        if (!approve) {
            if (remarks == null || remarks.isBlank()) {
                throw new BusinessRuleException("A rejection reason is required.");
            }
            req.setStatus(RequestStatus.REJECTED);
            req.setEscalationStatus("REJECTED");
            req.setRejectionReason(remarks.trim());
            requestRepository.save(req);

            if (req.getAidNeed() != null && req.getAidNeed().getApprovalStatus() == AidNeedStatus.PENDING) {
                AidNeed need = req.getAidNeed();
                need.setApprovalStatus(AidNeedStatus.REJECTED);
                need.setCoordinatorRemarks(remarks.trim());
                need.setApprovalDate(LocalDateTime.now());
                return toAidNeedDto(aidNeedRepository.save(need));
            }
            AidNeedDto rejectedDto = new AidNeedDto();
            rejectedDto.setApprovalStatus("REJECTED");
            rejectedDto.setCoordinatorRemarks(remarks.trim());
            rejectedDto.setSourceRequestId(req.getRequestId());
            rejectedDto.setLinkedRequestIds(List.of(req.getRequestId()));
            return rejectedDto;
        }

        // Prevent duplicate Aid Need creation using both link reference and unique source_request_id check
        if (req.getAidNeed() != null) {
            AidNeed existingNeed = req.getAidNeed();
            if (existingNeed.getApprovalStatus() != AidNeedStatus.PENDING) {
                throw new BusinessRuleException("An Aid Need (#" + existingNeed.getNeedId() + ") already exists for Request #" + requestId + ".");
            }
            return approveOrRejectAidNeed(email, existingNeed.getNeedId(), true, remarks);
        }
        Optional<AidNeed> existingBySource = aidNeedRepository.findBySourceRequestId(requestId);
        if (existingBySource.isPresent()) {
            AidNeed existingNeed = existingBySource.get();
            if (existingNeed.getApprovalStatus() != AidNeedStatus.PENDING) {
                throw new BusinessRuleException("An Aid Need (#" + existingNeed.getNeedId() + ") already exists for Request #" + requestId + ".");
            }
            req.setAidNeed(existingNeed);
            requestRepository.save(req);
            return approveOrRejectAidNeed(email, existingNeed.getNeedId(), true, remarks);
        }

        User mcUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Main Coordinator user not found."));
        MainCoordinator mc = mainCoordinatorRepository.findByUserUserId(mcUser.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Main Coordinator profile not found."));

        int availableStock = fetchActiveOffers().stream()
                .filter(o -> o.getResourceType().equalsIgnoreCase(req.getResourceType()))
                .mapToInt(ResourceOffer::getAvailableQuantity)
                .sum();
        int priorityScore = computePriorityScore(req.getUrgency(), req.getAffectedPeople(), req.getRequiredQuantity(), availableStock);

        AidNeed need = new AidNeed();
        need.setMainCoordinator(mc);
        need.setFieldCoordinator(req.getAssignedCoordinator());
        need.setSourceRequestId(req.getRequestId());
        need.setNeedDescription(req.getDescription());
        need.setResourceType(req.getResourceType());
        need.setLocation(req.getLocation() != null && !req.getLocation().isBlank()
                ? req.getLocation()
                : req.getAssignedCoordinator().getAssignedArea());
        need.setUrgency(req.getUrgency());
        need.setPriorityLevel(scoreToLevel(priorityScore));
        need.setPriorityScore(priorityScore);
        need.setAffectedPeople(req.getAffectedPeople());
        need.setTotalQuantityRequired(req.getRequiredQuantity());
        need.setAllocatedQuantity(0);
        need.setApprovalStatus(AidNeedStatus.APPROVED);
        need.setCoordinatorRemarks(remarks != null && !remarks.isBlank()
                ? remarks.trim()
                : "Approved from Community Request #" + req.getRequestId() + ".");
        need.setApprovalDate(LocalDateTime.now());
        AidNeed savedNeed = aidNeedRepository.save(need);

        req.setAidNeed(savedNeed);
        req.setStatus(RequestStatus.APPROVED);
        req.setEscalationStatus("APPROVED");
        if (req.getEscalatedAt() == null) {
            req.setEscalatedAt(LocalDateTime.now());
        }
        requestRepository.save(req);

        AidNeedDto dto = toAidNeedDto(savedNeed);
        dto.setSourceRequestId(req.getRequestId());
        dto.setLinkedRequestIds(List.of(req.getRequestId()));
        return dto;
    }

    @Override
    @Transactional
    public AllocationDto createAllocation(String mainCoordinatorEmail, AllocationDto dto) {
        User user = userRepository.findByEmail(mainCoordinatorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Main Coordinator user not found."));
        MainCoordinator mc = mainCoordinatorRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Main Coordinator profile not found."));

        // Acquire pessimistic write locks to prevent concurrent double-allocation of stock
        AidNeed need = aidNeedRepository.findByIdForUpdate(dto.getNeedId())
                .orElseThrow(() -> new ResourceNotFoundException("Aid Need not found."));
        ResourceOffer offer = offerRepository.findByIdForUpdate(dto.getOfferId())
                .orElseThrow(() -> new ResourceNotFoundException("Resource Offer not found."));

        if (need.getApprovalStatus() == AidNeedStatus.FULLY_ALLOCATED
                || need.getAllocatedQuantity() >= need.getTotalQuantityRequired()) {
            throw new BusinessRuleException("Aid Need #" + need.getNeedId() + " is already FULLY_ALLOCATED.");
        }
        if (need.getApprovalStatus() != AidNeedStatus.APPROVED
                && need.getApprovalStatus() != AidNeedStatus.PARTIALLY_ALLOCATED) {
            throw new BusinessRuleException("Aid Need #" + need.getNeedId() + " must be APPROVED before allocating resources.");
        }
        if (offer.getOrganization().getVerificationStatus() != VerificationStatus.APPROVED) {
            throw new BusinessRuleException("Resource Offer belongs to an unapproved organization.");
        }
        if (offer.getStatus() == ResourceStatus.EXPIRED ||
                (offer.getExpiryDate() != null && offer.getExpiryDate().isBefore(LocalDate.now()))) {
            throw new BusinessRuleException("Cannot allocate from an expired Resource Offer.");
        }
        if (dto.getAllocatedQuantity() <= 0) {
            throw new BusinessRuleException("Allocated quantity must be greater than zero.");
        }
        boolean isVehicle = "RESCUE_VEHICLE".equals(offer.getResourceCategory());
        List<RescueVehicle> vehiclesToReserve = List.of();
        if (isVehicle) {
            if (dto.getVehicleIds() != null && !dto.getVehicleIds().isEmpty()) {
                vehiclesToReserve = rescueVehicleRepository.findByIdsForUpdate(dto.getVehicleIds());
                if (vehiclesToReserve.size() != dto.getVehicleIds().size()) {
                    throw new BusinessRuleException("One or more selected rescue vehicles could not be found.");
                }
                for (RescueVehicle rv : vehiclesToReserve) {
                    if (!rv.getResourceOffer().getOfferId().equals(offer.getOfferId())) {
                        throw new BusinessRuleException("Vehicle " + rv.getVehicleCode() + " does not belong to Offer #" + offer.getOfferId() + ".");
                    }
                    if (rv.getAvailabilityStatus() != VehicleAvailabilityStatus.AVAILABLE || rv.getActiveAllocationId() != null) {
                        throw new BusinessRuleException("Vehicle " + rv.getVehicleCode() + " is already reserved or unavailable.");
                    }
                }
                if (vehiclesToReserve.size() != dto.getAllocatedQuantity()) {
                    dto.setAllocatedQuantity(vehiclesToReserve.size());
                }
            } else {
                List<RescueVehicle> availUnits = rescueVehicleRepository.findAvailableByOfferIdForUpdate(
                        offer.getOfferId(), VehicleAvailabilityStatus.AVAILABLE);
                if (availUnits.size() < dto.getAllocatedQuantity()) {
                    throw new BusinessRuleException("Requested vehicles (" + dto.getAllocatedQuantity()
                            + ") exceeds available unreserved vehicles (" + availUnits.size() + ").");
                }
                vehiclesToReserve = availUnits.subList(0, dto.getAllocatedQuantity());
            }
        } else if (dto.getAllocatedQuantity() > offer.getAvailableQuantity()) {
            throw new BusinessRuleException("Allocated quantity (" + dto.getAllocatedQuantity()
                    + ") exceeds available stock (" + offer.getAvailableQuantity() + ").");
        }

        // Update available stock (permanent deduction for consumables; temporary reservation for rescue vehicles)
        int remaining = offer.getAvailableQuantity() - dto.getAllocatedQuantity();
        offer.setAvailableQuantity(remaining);
        if (isVehicle) {
            offer.setStatus(remaining == 0 ? ResourceStatus.RESERVED : ResourceStatus.PARTIALLY_RESERVED);
        } else {
            offer.setStatus(remaining == 0 ? ResourceStatus.FULLY_ALLOCATED : ResourceStatus.PARTIALLY_ALLOCATED);
        }
        offerRepository.save(offer);

        // Update AidNeed allocated progress
        int newAllocatedTotal = need.getAllocatedQuantity() + dto.getAllocatedQuantity();
        need.setAllocatedQuantity(newAllocatedTotal);
        if (newAllocatedTotal >= need.getTotalQuantityRequired()) {
            need.setApprovalStatus(AidNeedStatus.FULLY_ALLOCATED);
        } else {
            need.setApprovalStatus(AidNeedStatus.PARTIALLY_ALLOCATED);
        }
        aidNeedRepository.save(need);

        Allocation allocation = new Allocation();
        allocation.setAidNeed(need);
        allocation.setResourceOffer(offer);
        allocation.setMainCoordinator(mc);
        allocation.setAllocatedQuantity(dto.getAllocatedQuantity());
        allocation.setAllocatedRegion(dto.getAllocatedRegion().trim());
        allocation.setVehicleType(isVehicle
                ? (dto.getVehicleType() != null && !dto.getVehicleType().isBlank() ? dto.getVehicleType().trim() : offer.getVehicleType())
                : null);
        allocation.setVehicleCapacity(isVehicle
                ? (dto.getVehicleCapacity() != null && !dto.getVehicleCapacity().isBlank() ? dto.getVehicleCapacity().trim() : offer.getVehicleCapacity())
                : null);
        allocation.setVehiclesReturned(false);
        allocation.setStatus(AllocationStatus.CONFIRMED);
        allocation.setRemarks(dto.getRemarks());
        Allocation savedAllocation = allocationRepository.save(allocation);

        if (isVehicle && !vehiclesToReserve.isEmpty()) {
            List<String> reservedIds = new ArrayList<>();
            for (RescueVehicle rv : vehiclesToReserve) {
                rv.setAvailabilityStatus(VehicleAvailabilityStatus.RESERVED);
                rv.setActiveAllocationId(savedAllocation.getAllocationId());
                rescueVehicleRepository.save(rv);
                reservedIds.add(String.valueOf(rv.getVehicleId()));
            }
            savedAllocation.setReservedVehicleIds(String.join(",", reservedIds));
            savedAllocation = allocationRepository.save(savedAllocation);
        }

        // Automatically create a Dispatch Task assigned to an available volunteer (matching region preferred)
        Volunteer selectedVolunteer = resolveVolunteerForAllocation(dto.getVolunteerId(), dto.getAllocatedRegion());
        DispatchTask createdTask = null;
        if (selectedVolunteer != null) {
            DispatchTask task = new DispatchTask();
            task.setAllocation(savedAllocation);
            task.setVolunteer(selectedVolunteer);
            task.setDeliveryLocation(dto.getAllocatedRegion().trim());
            task.setAssignedQuantity(dto.getAllocatedQuantity());
            task.setStatus(DispatchStatus.ASSIGNED);
            task.setPriority(need.getPriorityLevel());
            task.setDueDate(defaultDueDate(need.getPriorityLevel()));
            task.setVehicleType(savedAllocation.getVehicleType());
            task.setVehicleCapacity(savedAllocation.getVehicleCapacity());
            task.setOperatorName(dto.getOperatorName() != null && !dto.getOperatorName().isBlank()
                    ? dto.getOperatorName().trim()
                    : selectedVolunteer.getUser().getFullName());
            task.setVehicleReturnStatus(isVehicle ? VehicleReturnStatus.RESERVED : VehicleReturnStatus.NOT_APPLICABLE);
            task.setNotes(dto.getRemarks() != null && !dto.getRemarks().isBlank()
                    ? dto.getRemarks()
                    : "Auto-dispatched from Allocation #" + savedAllocation.getAllocationId());
            createdTask = dispatchTaskRepository.save(task);

            savedAllocation.setStatus(AllocationStatus.DISPATCHED);
            savedAllocation = allocationRepository.save(savedAllocation);
        }

        AllocationDto result = toAllocationDto(savedAllocation);
        if (createdTask != null) {
            result.setAssignedTaskId(createdTask.getTaskId());
            result.setAssignedVolunteerName(createdTask.getVolunteer().getUser().getFullName());
            result.setDispatchStatus(createdTask.getStatus().name());
            result.setVehicleReturnStatus(createdTask.getVehicleReturnStatus().name());
        }
        return result;
    }

    private Volunteer resolveVolunteerForAllocation(Long explicitVolunteerId, String region) {
        if (explicitVolunteerId != null) {
            return volunteerRepository.findById(explicitVolunteerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Selected volunteer not found."));
        }
        List<Volunteer> available = volunteerRepository.findByAvailabilityStatusIgnoreCase("AVAILABLE");
        if (available.isEmpty()) {
            available = volunteerRepository.findAll();
        }
        if (available.isEmpty()) {
            return null;
        }
        String normalizedRegion = region == null ? "" : region.toLowerCase();
        return available.stream()
                .filter(v -> v.getAssignedArea() != null && normalizedRegion.contains(v.getAssignedArea().toLowerCase()))
                .findFirst()
                .orElse(available.get(0));
    }

    private LocalDate defaultDueDate(UrgencyLevel priority) {
        int days = switch (priority) {
            case CRITICAL -> 1;
            case HIGH -> 2;
            case MEDIUM -> 4;
            case LOW -> 6;
        };
        return LocalDate.now().plusDays(days);
    }

    @Override
    public List<AllocationDto> getAllocations(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        List<Allocation> list;
        if (user.getRole() == Role.ORGANIZATION) {
            Organization org = organizationRepository.findByUserUserId(user.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Organization not found."));
            list = allocationRepository.findByResourceOfferOrganizationOrganizationIdOrderByAllocationDateDesc(org.getOrganizationId());
        } else if (user.getRole() == Role.FIELD_COORDINATOR) {
            FieldCoordinator fc = fieldCoordinatorRepository.findByUserUserId(user.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Field Coordinator not found."));
            list = allocationRepository.findByAidNeedFieldCoordinatorCoordinatorIdOrderByAllocationDateDesc(fc.getCoordinatorId());
        } else {
            list = allocationRepository.findAllByOrderByAllocationDateDesc();
        }
        return list.stream().map(this::toAllocationDto).toList();
    }

    @Override
    public AllocationDto getAllocationById(Long id) {
        Allocation a = allocationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found."));
        return toAllocationDto(a);
    }

    // Rule-based Emergency Prioritization Mechanism (advisory ranking for Main Coordinator)
    private int computePriorityScore(UrgencyLevel urgency, int affectedPeople, int qtyRequired, int availableStock) {
        int score = switch (urgency) {
            case CRITICAL -> 45;
            case HIGH -> 30;
            case MEDIUM -> 18;
            case LOW -> 8;
        };
        score += Math.min(25, affectedPeople / 10);
        score += Math.min(15, qtyRequired / 20);
        score += (availableStock < qtyRequired) ? 15 : 5;
        return Math.min(100, score);
    }

    private UrgencyLevel scoreToLevel(int score) {
        if (score >= 75) return UrgencyLevel.CRITICAL;
        if (score >= 50) return UrgencyLevel.HIGH;
        if (score >= 30) return UrgencyLevel.MEDIUM;
        return UrgencyLevel.LOW;
    }

    private int urgencyRank(UrgencyLevel u) {
        return switch (u) {
            case CRITICAL -> 0;
            case HIGH -> 1;
            case MEDIUM -> 2;
            case LOW -> 3;
        };
    }

    private FieldCoordinator getFieldCoordinator(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return fieldCoordinatorRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Field Coordinator profile not found."));
    }

    private AidNeedDto toAidNeedDto(AidNeed need) {
        AidNeedDto dto = new AidNeedDto();
        dto.setNeedId(need.getNeedId());
        dto.setMainCoordinatorId(need.getMainCoordinator().getMainCoordinatorId());
        if (need.getFieldCoordinator() != null) {
            dto.setFieldCoordinatorId(need.getFieldCoordinator().getCoordinatorId());
            dto.setFieldCoordinatorName(need.getFieldCoordinator().getUser().getFullName());
            dto.setFieldCoordinatorArea(need.getFieldCoordinator().getAssignedArea());
        }
        dto.setNeedDescription(need.getNeedDescription());
        dto.setResourceType(need.getResourceType());
        dto.setLocation(need.getLocation());
        dto.setUrgency(need.getUrgency().name());
        dto.setPriorityLevel(need.getPriorityLevel().name());
        dto.setPriorityScore(need.getPriorityScore());
        dto.setAffectedPeople(need.getAffectedPeople());
        dto.setTotalQuantityRequired(need.getTotalQuantityRequired());
        dto.setAllocatedQuantity(need.getAllocatedQuantity());
        dto.setRemainingQuantity(Math.max(0, need.getTotalQuantityRequired() - need.getAllocatedQuantity()));
        dto.setApprovalStatus(need.getApprovalStatus().name());
        dto.setSourceRequestId(need.getSourceRequestId());
        dto.setCoordinatorRemarks(need.getCoordinatorRemarks());
        dto.setApprovalDate(need.getApprovalDate());
        List<Long> linked = need.getCommunityRequests().stream().map(CommunityRequest::getRequestId).toList();
        if (linked.isEmpty() && need.getSourceRequestId() != null) {
            linked = List.of(need.getSourceRequestId());
        }
        dto.setLinkedRequestIds(linked);
        return dto;
    }

    private AllocationDto toAllocationDto(Allocation a) {
        AllocationDto dto = new AllocationDto();
        dto.setAllocationId(a.getAllocationId());
        dto.setNeedId(a.getAidNeed().getNeedId());
        dto.setOfferId(a.getResourceOffer().getOfferId());
        dto.setMainCoordinatorId(a.getMainCoordinator().getMainCoordinatorId());
        dto.setOrganizationName(a.getResourceOffer().getOrganization().getOrganizationName());
        dto.setResourceType(a.getResourceOffer().getResourceType());
        dto.setResourceCategory(a.getResourceOffer().getResourceCategory());
        dto.setAllocatedQuantity(a.getAllocatedQuantity());
        dto.setAllocatedRegion(a.getAllocatedRegion());
        dto.setVehicleType(a.getVehicleType());
        dto.setVehicleCapacity(a.getVehicleCapacity());
        dto.setReservedVehicleIds(a.getReservedVehicleIds());
        dto.setVehiclesReturned(a.isVehiclesReturned());
        dto.setReturnedAt(a.getReturnedAt());
        if (a.getReservedVehicleIds() != null && !a.getReservedVehicleIds().isBlank()) {
            List<String> codes = rescueVehicleRepository.findAllById(
                    Arrays.stream(a.getReservedVehicleIds().split(","))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .map(Long::valueOf)
                            .toList()
            ).stream().map(RescueVehicle::getVehicleCode).toList();
            dto.setReservedVehicleCodes(codes);
        }
        dto.setAllocationDate(a.getAllocationDate());
        dto.setStatus(a.getStatus().name());
        dto.setRemarks(a.getRemarks());
        if (a.getDispatchTasks() != null && !a.getDispatchTasks().isEmpty()) {
            DispatchTask latest = a.getDispatchTasks().stream()
                    .max(Comparator.comparing(DispatchTask::getUpdatedAt))
                    .orElse(a.getDispatchTasks().get(0));
            dto.setAssignedTaskId(latest.getTaskId());
            dto.setAssignedVolunteerName(latest.getVolunteer().getUser().getFullName());
            dto.setOperatorName(latest.getOperatorName());
            dto.setDispatchStatus(latest.getStatus().name());
            dto.setVehicleReturnStatus(latest.getVehicleReturnStatus() != null ? latest.getVehicleReturnStatus().name() : null);
        }
        return dto;
    }
}
