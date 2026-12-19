package com.relieflink.service.impl;

import com.relieflink.dto.OrganizationDto;
import com.relieflink.dto.RescueVehicleDto;
import com.relieflink.dto.ResourceOfferDto;
import com.relieflink.entity.Organization;
import com.relieflink.entity.RescueVehicle;
import com.relieflink.entity.ResourceOffer;
import com.relieflink.entity.User;
import com.relieflink.entity.enums.ResourceStatus;
import com.relieflink.entity.enums.Role;
import com.relieflink.entity.enums.VehicleAvailabilityStatus;
import com.relieflink.entity.enums.VerificationStatus;
import com.relieflink.exception.BusinessRuleException;
import com.relieflink.exception.ResourceNotFoundException;
import com.relieflink.repository.OrganizationRepository;
import com.relieflink.repository.RescueVehicleRepository;
import com.relieflink.repository.ResourceOfferRepository;
import com.relieflink.repository.UserRepository;
import com.relieflink.service.ResourceOfferService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ResourceOfferServiceImpl implements ResourceOfferService {

    private final ResourceOfferRepository offerRepository;
    private final RescueVehicleRepository rescueVehicleRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;

    public ResourceOfferServiceImpl(ResourceOfferRepository offerRepository,
                                    RescueVehicleRepository rescueVehicleRepository,
                                    OrganizationRepository organizationRepository,
                                    UserRepository userRepository) {
        this.offerRepository = offerRepository;
        this.rescueVehicleRepository = rescueVehicleRepository;
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
    }

    @Override
    public OrganizationDto getOrganizationProfile(String email) {
        Organization org = getOrganizationForUser(email);
        return toOrgDto(org);
    }

    @Override
    @Transactional
    public OrganizationDto updateOrganizationProfile(String email, OrganizationDto dto) {
        Organization org = getOrganizationForUser(email);
        if (dto.getOrganizationName() != null) org.setOrganizationName(dto.getOrganizationName());
        if (dto.getOrganizationType() != null) org.setOrganizationType(dto.getOrganizationType());
        if (dto.getAddress() != null) org.setAddress(dto.getAddress());
        if (dto.getContactPerson() != null) org.setContactPerson(dto.getContactPerson());
        if (dto.getPhone() != null) org.getUser().setPhone(dto.getPhone());
        return toOrgDto(organizationRepository.save(org));
    }

    @Override
    @Transactional
    public ResourceOfferDto createOffer(String email, ResourceOfferDto dto) {
        Organization org = getOrganizationForUser(email);
        if (org.getVerificationStatus() != VerificationStatus.APPROVED) {
            throw new BusinessRuleException("Only Admin-approved organizations can publish resource offers.");
        }

        ResourceOffer offer = new ResourceOffer();
        offer.setOrganization(org);
        String resourceType = dto.getResourceType().trim();
        String category = resolveCategory(dto.getResourceCategory(), resourceType);
        offer.setResourceType(resourceType);
        offer.setResourceCategory(category);
        offer.setDescription(dto.getDescription());
        offer.setUnit(defaultUnit(dto.getUnit(), category));
        offer.setTotalQuantity(dto.getTotalQuantity());
        int initialAvail = dto.getAvailableQuantity() != null ? dto.getAvailableQuantity() : dto.getTotalQuantity();
        if (initialAvail < 0 || initialAvail > dto.getTotalQuantity()) {
            throw new BusinessRuleException("Available quantity must be between 0 and total quantity.");
        }
        offer.setAvailableQuantity(initialAvail);
        offer.setExpiryDate("RESCUE_VEHICLE".equals(category) ? null : dto.getExpiryDate());
        offer.setStorageLocation(dto.getStorageLocation());
        offer.setVehicleType("RESCUE_VEHICLE".equals(category)
                ? (dto.getVehicleType() != null && !dto.getVehicleType().isBlank() ? dto.getVehicleType().trim() : "Rescue Van")
                : dto.getVehicleType());
        offer.setVehicleCapacity(dto.getVehicleCapacity());
        offer.setCurrentLocation(dto.getCurrentLocation());
        offer.setRemarks(dto.getRemarks());
        offer.setStatus(computeStatus(offer));

        ResourceOffer saved = offerRepository.save(offer);

        if ("RESCUE_VEHICLE".equals(category)) {
            int total = saved.getTotalQuantity();
            for (int i = 1; i <= total; i++) {
                RescueVehicle rv = new RescueVehicle();
                rv.setResourceOffer(saved);
                rv.setVehicleCode(String.format("RV-%d-%02d", saved.getOfferId(), i));
                rv.setVehicleType(saved.getVehicleType());
                rv.setCapacity(saved.getVehicleCapacity());
                rv.setCurrentLocation(saved.getCurrentLocation());
                rv.setAvailabilityStatus(i <= saved.getAvailableQuantity()
                        ? VehicleAvailabilityStatus.AVAILABLE
                        : VehicleAvailabilityStatus.MAINTENANCE);
                rv.setRemarks(saved.getRemarks());
                rescueVehicleRepository.save(rv);
            }
        }

        return toOfferDto(saved);
    }

    @Override
    public List<ResourceOfferDto> getAllOffers(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        List<ResourceOffer> offers;
        if (user.getRole() == Role.ORGANIZATION) {
            Organization org = organizationRepository.findByUserUserId(user.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Organization not found."));
            offers = offerRepository.findByOrganizationOrganizationIdOrderByCreatedAtDesc(org.getOrganizationId());
        } else {
            offers = offerRepository.findAll();
        }
        return offers.stream().map(this::toOfferDto).toList();
    }

    @Override
    public List<ResourceOfferDto> getAvailableOffers(String resourceType, Long organizationId) {
        List<ResourceStatus> activeStatuses = List.of(
                ResourceStatus.AVAILABLE,
                ResourceStatus.PARTIALLY_ALLOCATED,
                ResourceStatus.PARTIALLY_RESERVED);
        return offerRepository.findAvailableActiveOffers(LocalDate.now(), activeStatuses, VerificationStatus.APPROVED).stream()
                .filter(o -> resourceType == null || resourceType.isBlank() || o.getResourceType().equalsIgnoreCase(resourceType))
                .filter(o -> organizationId == null || o.getOrganization().getOrganizationId().equals(organizationId))
                .map(this::toOfferDto)
                .toList();
    }

    @Override
    public ResourceOfferDto getOfferById(Long id) {
        ResourceOffer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found."));
        return toOfferDto(offer);
    }

    @Override
    @Transactional
    public ResourceOfferDto updateOffer(String email, Long id, ResourceOfferDto dto) {
        Organization org = getOrganizationForUser(email);
        ResourceOffer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found."));
        if (!offer.getOrganization().getOrganizationId().equals(org.getOrganizationId())) {
            throw new BusinessRuleException("You can only update your own organization's resource offers.");
        }
        boolean isVehicle = "RESCUE_VEHICLE".equals(offer.getResourceCategory());
        if (dto.getTotalQuantity() != null) {
            int inUse = offer.getTotalQuantity() - offer.getAvailableQuantity();
            if (isVehicle) {
                List<RescueVehicle> units = rescueVehicleRepository.findByResourceOfferOfferIdOrderByVehicleIdAsc(id);
                int reserved = (int) units.stream().filter(v -> v.getActiveAllocationId() != null).count();
                inUse = reserved;
            }
            if (dto.getTotalQuantity() < inUse) {
                throw new BusinessRuleException("Total quantity cannot be lower than already allocated/reserved stock (" + inUse + ").");
            }
            offer.setTotalQuantity(dto.getTotalQuantity());
            if (dto.getAvailableQuantity() == null) {
                offer.setAvailableQuantity(dto.getTotalQuantity() - inUse);
            }
        }
        if (dto.getAvailableQuantity() != null) {
            if (dto.getAvailableQuantity() > offer.getTotalQuantity() || dto.getAvailableQuantity() < 0) {
                throw new BusinessRuleException("Available quantity must be between 0 and total quantity.");
            }
            if (isVehicle) {
                List<RescueVehicle> units = rescueVehicleRepository.findByResourceOfferOfferIdOrderByVehicleIdAsc(id);
                long activeReserved = units.stream().filter(v -> v.getActiveAllocationId() != null).count();
                if (dto.getAvailableQuantity() > offer.getTotalQuantity() - activeReserved) {
                    throw new BusinessRuleException("Cannot mark actively reserved vehicles (" + activeReserved + ") as available until returned.");
                }
            }
            offer.setAvailableQuantity(dto.getAvailableQuantity());
        }
        if (dto.getExpiryDate() != null) offer.setExpiryDate(dto.getExpiryDate());
        if (dto.getDescription() != null) offer.setDescription(dto.getDescription());
        if (dto.getStorageLocation() != null) offer.setStorageLocation(dto.getStorageLocation());
        if (dto.getVehicleType() != null && !dto.getVehicleType().isBlank()) offer.setVehicleType(dto.getVehicleType().trim());
        if (dto.getVehicleCapacity() != null) offer.setVehicleCapacity(dto.getVehicleCapacity());
        if (dto.getCurrentLocation() != null) offer.setCurrentLocation(dto.getCurrentLocation());
        if (dto.getRemarks() != null) offer.setRemarks(dto.getRemarks());

        if (isVehicle) {
            List<RescueVehicle> units = rescueVehicleRepository.findByResourceOfferOfferIdOrderByVehicleIdAsc(id);
            int targetTotal = offer.getTotalQuantity();
            if (units.size() < targetTotal) {
                int nextIdx = units.size() + 1;
                while (units.size() < targetTotal) {
                    RescueVehicle rv = new RescueVehicle();
                    rv.setResourceOffer(offer);
                    rv.setVehicleCode(String.format("RV-%d-%02d", offer.getOfferId(), nextIdx++));
                    rv.setVehicleType(offer.getVehicleType() != null ? offer.getVehicleType() : "Rescue Van");
                    rv.setCapacity(offer.getVehicleCapacity());
                    rv.setCurrentLocation(offer.getCurrentLocation());
                    rv.setAvailabilityStatus(VehicleAvailabilityStatus.AVAILABLE);
                    rv.setRemarks(offer.getRemarks());
                    units.add(rescueVehicleRepository.save(rv));
                }
            } else if (units.size() > targetTotal) {
                for (int i = units.size() - 1; i >= 0 && units.size() > targetTotal; i--) {
                    RescueVehicle rv = units.get(i);
                    if (rv.getActiveAllocationId() == null) {
                        rescueVehicleRepository.delete(rv);
                        units.remove(i);
                    }
                }
            }
            for (RescueVehicle rv : units) {
                if (rv.getActiveAllocationId() == null) {
                    if (dto.getCurrentLocation() != null) rv.setCurrentLocation(dto.getCurrentLocation());
                    if (dto.getVehicleType() != null && !dto.getVehicleType().isBlank()) rv.setVehicleType(dto.getVehicleType().trim());
                    if (dto.getVehicleCapacity() != null) rv.setCapacity(dto.getVehicleCapacity());
                    if (dto.getRemarks() != null) rv.setRemarks(dto.getRemarks());
                    rescueVehicleRepository.save(rv);
                }
            }
        }

        offer.setStatus(computeStatus(offer));
        return toOfferDto(offerRepository.save(offer));
    }

    @Override
    @Transactional(readOnly = true)
    public List<RescueVehicleDto> getVehiclesForOffer(Long offerId) {
        if (!offerRepository.existsById(offerId)) {
            throw new ResourceNotFoundException("Resource offer not found.");
        }
        return rescueVehicleRepository.findByResourceOfferOfferIdOrderByVehicleIdAsc(offerId).stream()
                .map(this::toVehicleDto)
                .toList();
    }

    @Override
    @Transactional
    public void deleteOffer(String email, Long id) {
        Organization org = getOrganizationForUser(email);
        ResourceOffer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found."));
        if (!offer.getOrganization().getOrganizationId().equals(org.getOrganizationId())) {
            throw new BusinessRuleException("You can only delete your own organization's resource offers.");
        }
        if (!offer.getAllocations().isEmpty()) {
            throw new BusinessRuleException("Cannot delete an offer with existing allocations.");
        }
        offerRepository.delete(offer);
    }

    public static String resolveCategory(String explicitCategory, String resourceType) {
        if (explicitCategory != null && !explicitCategory.isBlank()) {
            String upper = explicitCategory.trim().toUpperCase();
            if (upper.contains("VEHICLE")) return "RESCUE_VEHICLE";
            if (upper.contains("FOOD")) return "FOOD_PACKETS";
        }
        String rt = resourceType == null ? "" : resourceType.toLowerCase();
        if (rt.contains("rescue vehicle") || rt.contains("ambulance") || rt.contains("rescue van") || rt.contains("rescue boat")) {
            return "RESCUE_VEHICLE";
        }
        if (rt.contains("food packet")) {
            return "FOOD_PACKETS";
        }
        return "CONSUMABLE";
    }

    private String defaultUnit(String unit, String category) {
        if (unit != null && !unit.isBlank()) return unit.trim();
        return switch (category) {
            case "FOOD_PACKETS" -> "Packets";
            case "RESCUE_VEHICLE" -> "Vehicles";
            default -> "Units";
        };
    }

    public ResourceStatus computeStatus(ResourceOffer offer) {
        boolean isVehicle = "RESCUE_VEHICLE".equals(offer.getResourceCategory());
        if (!isVehicle && offer.getExpiryDate() != null && offer.getExpiryDate().isBefore(LocalDate.now())) {
            return ResourceStatus.EXPIRED;
        }
        if (offer.getAvailableQuantity() <= 0) {
            return isVehicle ? ResourceStatus.RESERVED : ResourceStatus.FULLY_ALLOCATED;
        }
        if (offer.getAvailableQuantity() < offer.getTotalQuantity()) {
            return isVehicle ? ResourceStatus.PARTIALLY_RESERVED : ResourceStatus.PARTIALLY_ALLOCATED;
        }
        return ResourceStatus.AVAILABLE;
    }

    private Organization getOrganizationForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return organizationRepository.findByUserUserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Organization profile not found."));
    }

    private OrganizationDto toOrgDto(Organization org) {
        OrganizationDto dto = new OrganizationDto();
        dto.setOrganizationId(org.getOrganizationId());
        dto.setUserId(org.getUser().getUserId());
        dto.setOrganizationName(org.getOrganizationName());
        dto.setRegistrationNumber(org.getRegistrationNumber());
        dto.setOrganizationType(org.getOrganizationType());
        dto.setAddress(org.getAddress());
        dto.setContactPerson(org.getContactPerson());
        dto.setEmail(org.getUser().getEmail());
        dto.setPhone(org.getUser().getPhone());
        dto.setEmailVerified(org.getUser().isEmailVerified());
        dto.setVerificationStatus(org.getVerificationStatus().name());
        dto.setVerificationRemarks(org.getVerificationRemarks());
        dto.setVerifiedAt(org.getVerifiedAt());
        return dto;
    }

    public RescueVehicleDto toVehicleDto(RescueVehicle rv) {
        RescueVehicleDto dto = new RescueVehicleDto();
        dto.setVehicleId(rv.getVehicleId());
        dto.setOfferId(rv.getResourceOffer().getOfferId());
        dto.setVehicleCode(rv.getVehicleCode());
        dto.setVehicleType(rv.getVehicleType());
        dto.setCapacity(rv.getCapacity());
        dto.setCurrentLocation(rv.getCurrentLocation());
        dto.setAvailabilityStatus(rv.getAvailabilityStatus().name());
        dto.setActiveAllocationId(rv.getActiveAllocationId());
        dto.setRemarks(rv.getRemarks());
        return dto;
    }

    public ResourceOfferDto toOfferDto(ResourceOffer offer) {
        ResourceOfferDto dto = new ResourceOfferDto();
        dto.setOfferId(offer.getOfferId());
        dto.setOrganizationId(offer.getOrganization().getOrganizationId());
        dto.setOrganizationName(offer.getOrganization().getOrganizationName());
        dto.setResourceType(offer.getResourceType());
        dto.setResourceCategory(offer.getResourceCategory());
        dto.setDescription(offer.getDescription());
        dto.setUnit(offer.getUnit());
        dto.setTotalQuantity(offer.getTotalQuantity());
        dto.setAvailableQuantity(offer.getAvailableQuantity());
        dto.setExpiryDate(offer.getExpiryDate());
        dto.setStorageLocation(offer.getStorageLocation());
        dto.setVehicleType(offer.getVehicleType());
        dto.setVehicleCapacity(offer.getVehicleCapacity());
        dto.setCurrentLocation(offer.getCurrentLocation());
        dto.setRemarks(offer.getRemarks());
        if ("RESCUE_VEHICLE".equals(offer.getResourceCategory())) {
            List<RescueVehicle> units = rescueVehicleRepository.findByResourceOfferOfferIdOrderByVehicleIdAsc(offer.getOfferId());
            int reserved = (int) units.stream().filter(v -> v.getActiveAllocationId() != null).count();
            dto.setReservedCount(reserved);
            dto.setVehicles(units.stream().map(this::toVehicleDto).toList());
        } else {
            dto.setReservedCount(0);
        }
        dto.setStatus(computeStatus(offer).name());
        return dto;
    }
}
