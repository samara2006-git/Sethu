package com.relieflink.service;

import com.relieflink.dto.OrganizationDto;
import com.relieflink.dto.RescueVehicleDto;
import com.relieflink.dto.ResourceOfferDto;
import java.util.List;

public interface ResourceOfferService {
    OrganizationDto getOrganizationProfile(String email);
    OrganizationDto updateOrganizationProfile(String email, OrganizationDto dto);
    ResourceOfferDto createOffer(String email, ResourceOfferDto dto);
    List<ResourceOfferDto> getAllOffers(String email);
    List<ResourceOfferDto> getAvailableOffers(String resourceType, Long organizationId);
    ResourceOfferDto getOfferById(Long id);
    ResourceOfferDto updateOffer(String email, Long id, ResourceOfferDto dto);
    List<RescueVehicleDto> getVehiclesForOffer(Long offerId);
    void deleteOffer(String email, Long id);
}
