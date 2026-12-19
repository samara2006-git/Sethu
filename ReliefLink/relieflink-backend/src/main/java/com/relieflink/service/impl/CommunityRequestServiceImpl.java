package com.relieflink.service.impl;

import com.relieflink.dto.CommunityRequestDto;
import com.relieflink.entity.CommunityRequest;
import com.relieflink.entity.FieldCoordinator;
import com.relieflink.entity.User;
import com.relieflink.entity.enums.RequestStatus;
import com.relieflink.entity.enums.Role;
import com.relieflink.exception.BusinessRuleException;
import com.relieflink.exception.ResourceNotFoundException;
import com.relieflink.repository.CommunityRequestRepository;
import com.relieflink.repository.FieldCoordinatorRepository;
import com.relieflink.repository.UserRepository;
import com.relieflink.service.CommunityRequestService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class CommunityRequestServiceImpl implements CommunityRequestService {

    private final CommunityRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final FieldCoordinatorRepository fieldCoordinatorRepository;

    @Value("${relieflink.duplicate-detection.window-hours:48}")
    private int duplicateWindowHours;

    public CommunityRequestServiceImpl(CommunityRequestRepository requestRepository,
                                       UserRepository userRepository,
                                       FieldCoordinatorRepository fieldCoordinatorRepository) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.fieldCoordinatorRepository = fieldCoordinatorRepository;
    }

    @Override
    @Transactional
    public CommunityRequestDto createRequest(String userEmail, CommunityRequestDto dto) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        FieldCoordinator coordinator = resolveCoordinatorByLocation(dto.getLocation(), user.getAssignedCoordinator());
        if (coordinator == null) {
            throw new BusinessRuleException("No active Field Coordinator available for assignment.");
        }

        CommunityRequest entity = new CommunityRequest();
        entity.setUser(user);
        entity.setAssignedCoordinator(coordinator);
        entity.setResourceType(dto.getResourceType().trim());
        entity.setRequiredQuantity(dto.getRequiredQuantity());
        entity.setAffectedPeople(dto.getAffectedPeople() != null ? dto.getAffectedPeople() : 1);
        entity.setLocation(dto.getLocation().trim());
        entity.setUrgency(dto.getUrgency());
        entity.setSeverity(dto.getSeverity() != null && !dto.getSeverity().isBlank() ? dto.getSeverity() : dto.getUrgency().name());
        entity.setDescription(dto.getDescription().trim());
        entity.setStatus(RequestStatus.PENDING);

        // Duplicate request detection (flags warning without rejecting or deleting)
        LocalDateTime since = LocalDateTime.now().minusHours(duplicateWindowHours);
        List<CommunityRequest> recent = requestRepository.findRecentMatchingResourceType(
                since, entity.getResourceType(), RequestStatus.REJECTED);
        CommunityRequest match = findPotentialDuplicate(entity, recent);
        if (match != null) {
            entity.setDuplicateWarning(true);
            entity.setPotentialDuplicateOfId(match.getRequestId());
        }

        CommunityRequest saved = requestRepository.save(entity);
        return toDto(saved);
    }

    private CommunityRequest findPotentialDuplicate(CommunityRequest candidate, List<CommunityRequest> recent) {
        String candidateLoc = normalize(candidate.getLocation());
        Set<String> candidateTokens = tokenize(candidate.getDescription());

        for (CommunityRequest existing : recent) {
            String existingLoc = normalize(existing.getLocation());
            boolean sameUser = existing.getUser().getUserId().equals(candidate.getUser().getUserId());
            boolean similarLocation = existingLoc.equals(candidateLoc)
                    || existingLoc.contains(candidateLoc)
                    || candidateLoc.contains(existingLoc);

            double similarity = jaccard(candidateTokens, tokenize(existing.getDescription()));

            if ((sameUser && similarLocation) || (similarLocation && similarity >= 0.35) || similarity >= 0.65) {
                return existing;
            }
        }
        return null;
    }

    @Override
    public List<CommunityRequestDto> getMyRequests(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return requestRepository.findByUserUserIdOrderBySubmissionDateDesc(user.getUserId())
                .stream().map(this::toDto).toList();
    }

    @Override
    public CommunityRequestDto getRequestById(Long id) {
        CommunityRequest req = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community request not found."));
        return toDto(req);
    }

    @Override
    public List<CommunityRequestDto> getAreaRequests(String coordinatorEmail) {
        FieldCoordinator fc = getFieldCoordinator(coordinatorEmail);
        return requestRepository.findByAssignedCoordinatorCoordinatorIdOrderBySubmissionDateDesc(fc.getCoordinatorId())
                .stream().map(this::toDto).toList();
    }

    @Override
    @Transactional
    public CommunityRequestDto markUnderReview(Long id, String coordinatorEmail, String fieldNotes) {
        FieldCoordinator fc = getFieldCoordinator(coordinatorEmail);
        CommunityRequest req = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community request not found."));

        if (!req.getAssignedCoordinator().getCoordinatorId().equals(fc.getCoordinatorId())) {
            throw new BusinessRuleException("You can only review requests within your assigned area.");
        }
        if (req.getStatus() != RequestStatus.PENDING) {
            throw new BusinessRuleException("Only PENDING requests can be marked UNDER_REVIEW.");
        }

        req.setStatus(RequestStatus.UNDER_REVIEW);
        if (fieldNotes != null && !fieldNotes.isBlank()) {
            req.setFieldNotes(fieldNotes.trim());
        }
        return toDto(requestRepository.save(req));
    }

    @Override
    @Transactional
    public CommunityRequestDto verifyRequest(Long id, String coordinatorEmail, String fieldNotes) {
        FieldCoordinator fc = getFieldCoordinator(coordinatorEmail);
        CommunityRequest req = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community request not found."));

        if (!req.getAssignedCoordinator().getCoordinatorId().equals(fc.getCoordinatorId())) {
            throw new BusinessRuleException("You can only verify requests within your assigned area.");
        }
        if (req.getUser().getRole() == Role.COMMUNITY_USER && req.getUser().getEmail().equalsIgnoreCase(coordinatorEmail)) {
            throw new BusinessRuleException("Community Users cannot verify their own requests.");
        }
        if (req.getStatus() == RequestStatus.REJECTED) {
            throw new BusinessRuleException("Rejected requests cannot be verified.");
        }
        if (req.getStatus() == RequestStatus.APPROVED) {
            throw new BusinessRuleException("Request #" + req.getRequestId() + " is already approved.");
        }

        // Update existing request in place: status=VERIFIED, escalationStatus=ESCALATED, coordinator ID and timestamps
        LocalDateTime now = LocalDateTime.now();
        req.setAssignedCoordinator(fc);
        req.setStatus(RequestStatus.VERIFIED);
        req.setEscalationStatus("ESCALATED");
        req.setFieldNotes(fieldNotes != null && !fieldNotes.isBlank()
                ? fieldNotes.trim()
                : "Verified on-site and forwarded to Main Coordinator.");
        req.setVerifiedAt(now);
        req.setEscalatedAt(now);
        return toDto(requestRepository.save(req));
    }

    @Override
    @Transactional
    public CommunityRequestDto rejectRequest(Long id, String coordinatorEmail, String reason) {
        FieldCoordinator fc = getFieldCoordinator(coordinatorEmail);
        CommunityRequest req = requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community request not found."));
        if (!req.getAssignedCoordinator().getCoordinatorId().equals(fc.getCoordinatorId())) {
            throw new BusinessRuleException("You can only reject requests within your assigned area.");
        }
        if (reason == null || reason.isBlank()) {
            throw new BusinessRuleException("A rejection reason is required.");
        }

        req.setStatus(RequestStatus.REJECTED);
        req.setEscalationStatus("REJECTED");
        req.setRejectionReason(reason.trim());
        return toDto(requestRepository.save(req));
    }

    private FieldCoordinator getFieldCoordinator(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Coordinator user not found."));
        return fieldCoordinatorRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Field Coordinator profile not found."));
    }

    private FieldCoordinator resolveCoordinatorByLocation(String location, FieldCoordinator fallback) {
        List<FieldCoordinator> active = fieldCoordinatorRepository.findByActiveTrue();
        if (active.isEmpty()) {
            active = fieldCoordinatorRepository.findAll();
        }
        if (location != null && !location.isBlank()) {
            String normalizedLoc = location.trim().toLowerCase();
            // 1. Exact area match
            Optional<FieldCoordinator> exact = active.stream()
                    .filter(fc -> fc.getAssignedArea() != null && fc.getAssignedArea().trim().equalsIgnoreCase(location.trim()))
                    .findFirst();
            if (exact.isPresent()) {
                return exact.get();
            }
            // 2. Substring / prefix match (e.g., "South Valley District - School Shelter")
            Optional<FieldCoordinator> partial = active.stream()
                    .filter(fc -> fc.getAssignedArea() != null)
                    .filter(fc -> {
                        String area = fc.getAssignedArea().trim().toLowerCase();
                        return normalizedLoc.contains(area) || area.contains(normalizedLoc);
                    })
                    .max(Comparator.comparingInt(fc -> fc.getAssignedArea().length()));
            if (partial.isPresent()) {
                return partial.get();
            }
        }
        if (fallback != null && fallback.isActive()) {
            return fallback;
        }
        return active.stream().findFirst().orElse(fallback);
    }

    public CommunityRequestDto toDto(CommunityRequest req) {
        CommunityRequestDto dto = new CommunityRequestDto();
        dto.setRequestId(req.getRequestId());
        dto.setUserId(req.getUser().getUserId());
        dto.setRequesterName(req.getUser().getFullName());
        dto.setRequesterPhone(req.getUser().getPhone());
        dto.setAssignedCoordinatorId(req.getAssignedCoordinator().getCoordinatorId());
        dto.setAssignedCoordinatorName(req.getAssignedCoordinator().getUser().getFullName());
        dto.setAssignedArea(req.getAssignedCoordinator().getAssignedArea());
        if (req.getAidNeed() != null) {
            com.relieflink.entity.AidNeed need = req.getAidNeed();
            dto.setAidNeedId(need.getNeedId());
            dto.setAidNeedStatus(need.getApprovalStatus().name());
            dto.setTotalQuantityRequired(need.getTotalQuantityRequired());
            dto.setAllocatedQuantity(need.getAllocatedQuantity());

            // Surface the most recent dispatch task / delivery acknowledgement for Community & Field Coordinator tracking
            need.getAllocations().stream()
                    .flatMap(a -> a.getDispatchTasks().stream())
                    .max(Comparator.comparing(com.relieflink.entity.DispatchTask::getUpdatedAt))
                    .ifPresent(task -> {
                        dto.setDeliveryStatus(task.getStatus().name());
                        dto.setAssignedVolunteerName(task.getVolunteer().getUser().getFullName());
                        dto.setDueDate(task.getDueDate());
                        if (task.getDeliveryAcknowledgement() != null) {
                            dto.setAcknowledgedAt(task.getDeliveryAcknowledgement().getAcknowledgedAt());
                            dto.setAcknowledgementRemarks(task.getDeliveryAcknowledgement().getRemarks());
                        }
                    });
        }
        dto.setResourceType(req.getResourceType());
        dto.setRequiredQuantity(req.getRequiredQuantity());
        dto.setAffectedPeople(req.getAffectedPeople());
        dto.setLocation(req.getLocation());
        dto.setUrgency(req.getUrgency());
        dto.setSeverity(req.getSeverity());
        dto.setDescription(req.getDescription());
        dto.setSubmissionDate(req.getSubmissionDate());
        dto.setStatus(req.getStatus().name());
        dto.setEscalationStatus(req.getEscalationStatus());
        dto.setVerifiedAt(req.getVerifiedAt());
        dto.setEscalatedAt(req.getEscalatedAt());
        dto.setRejectionReason(req.getRejectionReason());
        dto.setFieldNotes(req.getFieldNotes());
        dto.setDuplicateWarning(req.isDuplicateWarning());
        dto.setPotentialDuplicateOfId(req.getPotentialDuplicateOfId());
        if (req.getPotentialDuplicateOfId() != null) {
            requestRepository.findById(req.getPotentialDuplicateOfId()).ifPresent(dup ->
                    dto.setPotentialDuplicateSummary("Req #" + dup.getRequestId() + " (" + dup.getLocation() + " · " + dup.getRequiredQuantity() + " " + dup.getResourceType() + ")")
            );
        }
        return dto;
    }

    private String normalize(String val) {
        return val == null ? "" : val.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").trim();
    }

    private Set<String> tokenize(String text) {
        if (text == null) return Collections.emptySet();
        String[] words = normalize(text).split("\\s+");
        Set<String> set = new HashSet<>();
        for (String w : words) {
            if (w.length() > 2) set.add(w);
        }
        return set;
    }

    private double jaccard(Set<String> a, Set<String> b) {
        if (a.isEmpty() || b.isEmpty()) return 0.0;
        Set<String> inter = new HashSet<>(a);
        inter.retainAll(b);
        Set<String> union = new HashSet<>(a);
        union.addAll(b);
        return (double) inter.size() / union.size();
    }
}
