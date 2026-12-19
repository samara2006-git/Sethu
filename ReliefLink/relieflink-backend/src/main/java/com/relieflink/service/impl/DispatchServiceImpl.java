package com.relieflink.service.impl;

import com.relieflink.dto.DeliveryAcknowledgementDto;
import com.relieflink.dto.DispatchTaskDto;
import com.relieflink.dto.VolunteerDto;
import com.relieflink.entity.*;
import com.relieflink.entity.enums.AllocationStatus;
import com.relieflink.entity.enums.DispatchStatus;
import com.relieflink.entity.enums.ResourceStatus;
import com.relieflink.entity.enums.Role;
import com.relieflink.entity.enums.UrgencyLevel;
import com.relieflink.entity.enums.VehicleAvailabilityStatus;
import com.relieflink.entity.enums.VehicleReturnStatus;
import com.relieflink.exception.BusinessRuleException;
import com.relieflink.exception.ResourceNotFoundException;
import com.relieflink.repository.*;
import com.relieflink.service.DispatchService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DispatchServiceImpl implements DispatchService {

    private final VolunteerRepository volunteerRepository;
    private final UserRepository userRepository;
    private final AllocationRepository allocationRepository;
    private final DispatchTaskRepository taskRepository;
    private final DeliveryAcknowledgementRepository acknowledgementRepository;
    private final FieldCoordinatorRepository fieldCoordinatorRepository;
    private final RescueVehicleRepository rescueVehicleRepository;
    private final ResourceOfferRepository resourceOfferRepository;

    public DispatchServiceImpl(VolunteerRepository volunteerRepository,
                               UserRepository userRepository,
                               AllocationRepository allocationRepository,
                               DispatchTaskRepository taskRepository,
                               DeliveryAcknowledgementRepository acknowledgementRepository,
                               FieldCoordinatorRepository fieldCoordinatorRepository,
                               RescueVehicleRepository rescueVehicleRepository,
                               ResourceOfferRepository resourceOfferRepository) {
        this.volunteerRepository = volunteerRepository;
        this.userRepository = userRepository;
        this.allocationRepository = allocationRepository;
        this.taskRepository = taskRepository;
        this.acknowledgementRepository = acknowledgementRepository;
        this.fieldCoordinatorRepository = fieldCoordinatorRepository;
        this.rescueVehicleRepository = rescueVehicleRepository;
        this.resourceOfferRepository = resourceOfferRepository;
    }

    @Override
    public Map<String, Object> getVolunteerDashboard(String volunteerEmail) {
        Volunteer volunteer = getVolunteer(volunteerEmail);
        List<DispatchTask> tasks = taskRepository.findByVolunteerVolunteerIdOrderByAssignedAtDesc(volunteer.getVolunteerId());

        Map<String, Object> map = new HashMap<>();
        map.put("volunteerId", volunteer.getVolunteerId());
        map.put("fullName", volunteer.getUser().getFullName());
        map.put("skills", volunteer.getSkills());
        map.put("vehicleType", volunteer.getVehicleType());
        map.put("assignedArea", volunteer.getAssignedArea());
        map.put("assignedTasks", tasks.size());
        map.put("pendingTasks", tasks.stream().filter(t -> t.getStatus() == DispatchStatus.ASSIGNED).count());
        map.put("acceptedTasks", tasks.stream().filter(t -> t.getStatus() == DispatchStatus.ACCEPTED || t.getStatus() == DispatchStatus.PICKED_UP).count());
        map.put("inTransitTasks", tasks.stream().filter(t -> t.getStatus() == DispatchStatus.IN_TRANSIT).count());
        map.put("completedDeliveries", tasks.stream().filter(t -> t.getStatus() == DispatchStatus.DELIVERED || t.getStatus() == DispatchStatus.COMPLETED).count());
        return map;
    }

    @Override
    public List<VolunteerDto> getAllVolunteers() {
        return volunteerRepository.findAll().stream().map(v -> {
            VolunteerDto dto = new VolunteerDto();
            dto.setVolunteerId(v.getVolunteerId());
            dto.setUserId(v.getUser().getUserId());
            dto.setFullName(v.getUser().getFullName());
            dto.setEmail(v.getUser().getEmail());
            dto.setPhone(v.getUser().getPhone());
            dto.setSkills(v.getSkills());
            dto.setAvailabilityStatus(v.getAvailabilityStatus());
            dto.setAssignedArea(v.getAssignedArea());
            dto.setVehicleType(v.getVehicleType());
            dto.setEmergencyContact(v.getEmergencyContact());
            return dto;
        }).toList();
    }

    @Override
    public List<DispatchTaskDto> getVolunteerTasks(String volunteerEmail) {
        Volunteer volunteer = getVolunteer(volunteerEmail);
        return taskRepository.findByVolunteerVolunteerIdOrderByAssignedAtDesc(volunteer.getVolunteerId())
                .stream().map(this::toTaskDto).toList();
    }

    @Override
    @Transactional
    public DispatchTaskDto acceptTask(String volunteerEmail, Long taskId) {
        Volunteer volunteer = getVolunteer(volunteerEmail);
        DispatchTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found."));
        if (!task.getVolunteer().getVolunteerId().equals(volunteer.getVolunteerId())) {
            throw new BusinessRuleException("You can only accept dispatch tasks assigned to you.");
        }
        task.setStatus(DispatchStatus.ACCEPTED);
        markVehiclesOnMission(task);
        return toTaskDto(taskRepository.save(task));
    }

    @Override
    @Transactional
    public DispatchTaskDto createDispatchTask(DispatchTaskDto dto) {
        Allocation allocation = allocationRepository.findById(dto.getAllocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found."));
        Volunteer volunteer = volunteerRepository.findById(dto.getVolunteerId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found."));

        UrgencyLevel priority = dto.getPriority() != null && !dto.getPriority().isBlank()
                ? UrgencyLevel.valueOf(dto.getPriority().toUpperCase())
                : allocation.getAidNeed().getPriorityLevel();
        LocalDate dueDate = dto.getDueDate() != null
                ? dto.getDueDate()
                : defaultDueDate(priority);

        boolean isVehicle = "RESCUE_VEHICLE".equals(allocation.getResourceOffer().getResourceCategory());
        DispatchTask task = new DispatchTask();
        task.setAllocation(allocation);
        task.setVolunteer(volunteer);
        task.setDeliveryLocation(dto.getDeliveryLocation());
        task.setAssignedQuantity(dto.getAssignedQuantity());
        task.setStatus(DispatchStatus.ASSIGNED);
        task.setPriority(priority);
        task.setDueDate(dueDate);
        task.setVehicleType(allocation.getVehicleType() != null ? allocation.getVehicleType() : allocation.getResourceOffer().getVehicleType());
        task.setVehicleCapacity(allocation.getVehicleCapacity() != null ? allocation.getVehicleCapacity() : allocation.getResourceOffer().getVehicleCapacity());
        task.setOperatorName(dto.getOperatorName() != null && !dto.getOperatorName().isBlank()
                ? dto.getOperatorName().trim()
                : volunteer.getUser().getFullName());
        task.setVehicleReturnStatus(isVehicle
                ? (allocation.isVehiclesReturned() ? VehicleReturnStatus.RETURNED : VehicleReturnStatus.RESERVED)
                : VehicleReturnStatus.NOT_APPLICABLE);
        task.setNotes(dto.getNotes());

        allocation.setStatus(AllocationStatus.DISPATCHED);
        allocationRepository.save(allocation);

        return toTaskDto(taskRepository.save(task));
    }

    @Override
    public List<DispatchTaskDto> getAllDispatchTasks(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() == Role.VOLUNTEER) {
            return getVolunteerTasks(userEmail);
        }
        if (user.getRole() == Role.FIELD_COORDINATOR) {
            FieldCoordinator fc = fieldCoordinatorRepository.findByUserUserId(user.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Field Coordinator not found."));
            return taskRepository.findByAllocationAidNeedFieldCoordinatorCoordinatorIdOrderByAssignedAtDesc(fc.getCoordinatorId())
                    .stream().map(this::toTaskDto).toList();
        }
        return taskRepository.findAllByOrderByAssignedAtDesc().stream().map(this::toTaskDto).toList();
    }

    @Override
    @Transactional
    public DispatchTaskDto updateTaskStatus(String userEmail, Long taskId, String status, String notes) {
        DispatchTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found."));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() == Role.VOLUNTEER && !task.getVolunteer().getUser().getUserId().equals(user.getUserId())) {
            throw new BusinessRuleException("You can only update your own assigned tasks.");
        }

        DispatchStatus nextStatus = DispatchStatus.valueOf(status.toUpperCase());
        task.setStatus(nextStatus);
        if (notes != null && !notes.isBlank()) {
            task.setNotes(notes);
        }
        boolean isVehicle = "RESCUE_VEHICLE".equals(task.getAllocation().getResourceOffer().getResourceCategory());
        if (nextStatus == DispatchStatus.ACCEPTED || nextStatus == DispatchStatus.PICKED_UP || nextStatus == DispatchStatus.IN_TRANSIT) {
            markVehiclesOnMission(task);
        }
        if (nextStatus == DispatchStatus.DELIVERED || nextStatus == DispatchStatus.COMPLETED) {
            Allocation allocation = task.getAllocation();
            if (isVehicle) {
                allocation.setStatus(allocation.isVehiclesReturned() && task.getDeliveryAcknowledgement() != null
                        ? AllocationStatus.COMPLETED
                        : AllocationStatus.DISPATCHED);
            } else {
                allocation.setStatus(task.getDeliveryAcknowledgement() != null
                        ? AllocationStatus.COMPLETED
                        : AllocationStatus.DISPATCHED);
            }
            allocationRepository.save(allocation);
        }
        return toTaskDto(taskRepository.save(task));
    }

    @Override
    @Transactional
    public DispatchTaskDto recordVehicleReturn(String userEmail, Long taskId, String returnLocation, String remarks) {
        DispatchTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found."));
        Allocation allocation = task.getAllocation();
        ResourceOffer offer = allocation.getResourceOffer();
        if (!"RESCUE_VEHICLE".equals(offer.getResourceCategory())) {
            throw new BusinessRuleException("Vehicle return tracking applies only to Rescue Vehicle allocations.");
        }
        releaseVehiclesForAllocation(allocation, task, returnLocation, remarks);
        return toTaskDto(taskRepository.save(task));
    }

    private void markVehiclesOnMission(DispatchTask task) {
        Allocation alloc = task.getAllocation();
        if (!"RESCUE_VEHICLE".equals(alloc.getResourceOffer().getResourceCategory())) return;
        if (alloc.isVehiclesReturned()) return;
        task.setVehicleReturnStatus(VehicleReturnStatus.DEPLOYED);
        List<RescueVehicle> vehicles = rescueVehicleRepository.findByActiveAllocationId(alloc.getAllocationId());
        for (RescueVehicle rv : vehicles) {
            rv.setAvailabilityStatus(VehicleAvailabilityStatus.ON_MISSION);
            rescueVehicleRepository.save(rv);
        }
    }

    private void releaseVehiclesForAllocation(Allocation allocation, DispatchTask task, String returnLocation, String remarks) {
        if (allocation.isVehiclesReturned()) {
            return;
        }
        ResourceOffer offer = resourceOfferRepository.findByIdForUpdate(allocation.getResourceOffer().getOfferId())
                .orElse(allocation.getResourceOffer());
        List<RescueVehicle> vehicles = rescueVehicleRepository.findByActiveAllocationId(allocation.getAllocationId());
        if (vehicles.isEmpty() && allocation.getReservedVehicleIds() != null && !allocation.getReservedVehicleIds().isBlank()) {
            List<Long> ids = Arrays.stream(allocation.getReservedVehicleIds().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .map(Long::valueOf)
                    .toList();
            vehicles = rescueVehicleRepository.findByIdsForUpdate(ids);
        }
        for (RescueVehicle rv : vehicles) {
            rv.setAvailabilityStatus(VehicleAvailabilityStatus.AVAILABLE);
            rv.setActiveAllocationId(null);
            if (returnLocation != null && !returnLocation.isBlank()) {
                rv.setCurrentLocation(returnLocation.trim());
            }
            rescueVehicleRepository.save(rv);
        }
        int restoredCount = vehicles.isEmpty() ? allocation.getAllocatedQuantity() : vehicles.size();
        int nextAvail = Math.min(offer.getTotalQuantity(), offer.getAvailableQuantity() + restoredCount);
        offer.setAvailableQuantity(nextAvail);
        offer.setStatus(nextAvail >= offer.getTotalQuantity()
                ? ResourceStatus.AVAILABLE
                : (nextAvail > 0 ? ResourceStatus.PARTIALLY_RESERVED : ResourceStatus.RESERVED));
        if (returnLocation != null && !returnLocation.isBlank()) {
            offer.setCurrentLocation(returnLocation.trim());
        }
        resourceOfferRepository.save(offer);

        LocalDateTime now = LocalDateTime.now();
        allocation.setVehiclesReturned(true);
        allocation.setReturnedAt(now);
        allocation.setStatus(AllocationStatus.COMPLETED);
        allocationRepository.save(allocation);

        task.setVehicleReturnStatus(VehicleReturnStatus.RETURNED);
        task.setReturnedAt(now);
        if (task.getStatus() != DispatchStatus.COMPLETED) {
            task.setStatus(DispatchStatus.COMPLETED);
        }
        if (remarks != null && !remarks.isBlank()) {
            task.setNotes(remarks.trim());
        }
    }

    @Override
    @Transactional
    public DeliveryAcknowledgementDto createAcknowledgement(String volunteerEmail, DeliveryAcknowledgementDto dto) {
        DispatchTask task = taskRepository.findById(dto.getTaskId())
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found."));
        Allocation allocation = task.getAllocation();
        boolean isVehicle = "RESCUE_VEHICLE".equals(allocation.getResourceOffer().getResourceCategory());

        if (isVehicle) {
            if (task.getStatus() != DispatchStatus.COMPLETED) {
                task.setStatus(DispatchStatus.COMPLETED);
            }
        } else if (task.getStatus() != DispatchStatus.DELIVERED) {
            task.setStatus(DispatchStatus.DELIVERED);
        }

        if (acknowledgementRepository.findByDispatchTaskTaskId(task.getTaskId()).isPresent()) {
            throw new BusinessRuleException("A delivery acknowledgement already exists for task #" + task.getTaskId());
        }

        DeliveryAcknowledgement ack = new DeliveryAcknowledgement();
        ack.setDispatchTask(task);
        ack.setRecipientName(dto.getRecipientName().trim());
        ack.setCompletionStatus(isVehicle ? "RESCUE_COMPLETED" : (dto.getCompletionStatus() != null && !dto.getCompletionStatus().isBlank() ? dto.getCompletionStatus() : "DELIVERED"));
        ack.setDeliveredQuantity(isVehicle
                ? null
                : (dto.getDeliveredQuantity() != null ? dto.getDeliveredQuantity() : task.getAssignedQuantity()));

        if (isVehicle) {
            boolean returned = Boolean.TRUE.equals(dto.getVehicleReturned()) || "RETURNED".equalsIgnoreCase(dto.getVehicleReturnStatus());
            ack.setVehicleReturned(returned);
            ack.setVehicleReturnStatus(returned ? "RETURNED" : "PENDING_RETURN");
            if (returned) {
                releaseVehiclesForAllocation(allocation, task, dto.getReturnLocation(), dto.getRemarks());
            } else {
                allocation.setStatus(AllocationStatus.DISPATCHED);
                allocationRepository.save(allocation);
            }
        } else {
            ack.setVehicleReturned(null);
            ack.setVehicleReturnStatus("NOT_APPLICABLE");
            allocation.setStatus(AllocationStatus.COMPLETED);
            allocationRepository.save(allocation);
        }

        taskRepository.save(task);
        ack.setRemarks(dto.getRemarks());
        ack.setConfirmedByCoordinator(true);
        DeliveryAcknowledgement savedAck = acknowledgementRepository.save(ack);

        return toAckDto(savedAck);
    }

    @Override
    public List<DeliveryAcknowledgementDto> getAllAcknowledgements() {
        return acknowledgementRepository.findAllByOrderByAcknowledgedAtDesc().stream()
                .map(this::toAckDto).toList();
    }

    private Volunteer getVolunteer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return volunteerRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found."));
    }

    private DispatchTaskDto toTaskDto(DispatchTask task) {
        DispatchTaskDto dto = new DispatchTaskDto();
        Allocation alloc = task.getAllocation();
        ResourceOffer offer = alloc.getResourceOffer();
        dto.setTaskId(task.getTaskId());
        dto.setAllocationId(alloc.getAllocationId());
        dto.setVolunteerId(task.getVolunteer().getVolunteerId());
        dto.setVolunteerName(task.getVolunteer().getUser().getFullName());
        dto.setResourceType(offer.getResourceType());
        dto.setResourceCategory(offer.getResourceCategory());
        dto.setOrganizationName(offer.getOrganization().getOrganizationName());
        dto.setDestinationArea(alloc.getAllocatedRegion());
        dto.setDeliveryLocation(task.getDeliveryLocation());
        dto.setAssignedQuantity(task.getAssignedQuantity());
        dto.setStatus(task.getStatus().name());
        dto.setVehicleType(task.getVehicleType() != null ? task.getVehicleType() : alloc.getVehicleType());
        dto.setVehicleCapacity(task.getVehicleCapacity() != null ? task.getVehicleCapacity() : alloc.getVehicleCapacity());
        if (alloc.getReservedVehicleIds() != null && !alloc.getReservedVehicleIds().isBlank()) {
            List<String> codes = rescueVehicleRepository.findAllById(
                    Arrays.stream(alloc.getReservedVehicleIds().split(","))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .map(Long::valueOf)
                            .toList()
            ).stream().map(RescueVehicle::getVehicleCode).toList();
            dto.setReservedVehicleCodes(String.join(", ", codes));
        }
        dto.setOperatorName(task.getOperatorName() != null ? task.getOperatorName() : task.getVolunteer().getUser().getFullName());
        dto.setVehicleReturnStatus(task.getVehicleReturnStatus() != null ? task.getVehicleReturnStatus().name() : VehicleReturnStatus.NOT_APPLICABLE.name());
        dto.setReturnedAt(task.getReturnedAt());
        dto.setPriority(task.getPriority() != null ? task.getPriority().name() : UrgencyLevel.MEDIUM.name());
        dto.setDueDate(task.getDueDate());
        dto.setAssignedAt(task.getAssignedAt());
        dto.setUpdatedAt(task.getUpdatedAt());
        dto.setNotes(task.getNotes());
        boolean acked = task.getDeliveryAcknowledgement() != null;
        dto.setAcknowledged(acked);
        if (acked) {
            dto.setAcknowledgedAt(task.getDeliveryAcknowledgement().getAcknowledgedAt());
            dto.setAcknowledgementRemarks(task.getDeliveryAcknowledgement().getRemarks());
            dto.setDeliveredQuantity(task.getDeliveryAcknowledgement().getDeliveredQuantity());
        }
        return dto;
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

    private DeliveryAcknowledgementDto toAckDto(DeliveryAcknowledgement ack) {
        DeliveryAcknowledgementDto dto = new DeliveryAcknowledgementDto();
        DispatchTask task = ack.getDispatchTask();
        ResourceOffer offer = task.getAllocation().getResourceOffer();
        dto.setAcknowledgementId(ack.getAcknowledgementId());
        dto.setTaskId(task.getTaskId());
        dto.setAcknowledgedAt(ack.getAcknowledgedAt());
        dto.setRecipientName(ack.getRecipientName());
        dto.setCompletionStatus(ack.getCompletionStatus());
        dto.setDeliveredQuantity(ack.getDeliveredQuantity());
        dto.setVehicleReturned(ack.getVehicleReturned());
        dto.setVehicleReturnStatus(ack.getVehicleReturnStatus());
        if ("RESCUE_VEHICLE".equals(offer.getResourceCategory()) && Boolean.TRUE.equals(ack.getVehicleReturned())) {
            dto.setReturnLocation(offer.getCurrentLocation());
        }
        dto.setRemarks(ack.getRemarks());
        dto.setConfirmedByCoordinator(ack.isConfirmedByCoordinator());
        dto.setDeliveryLocation(task.getDeliveryLocation());
        dto.setVolunteerName(task.getVolunteer().getUser().getFullName());
        dto.setResourceType(offer.getResourceType());
        dto.setResourceCategory(offer.getResourceCategory());
        return dto;
    }
}
