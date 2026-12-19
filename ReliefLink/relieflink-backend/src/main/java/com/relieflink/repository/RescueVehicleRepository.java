package com.relieflink.repository;

import com.relieflink.entity.RescueVehicle;
import com.relieflink.entity.enums.VehicleAvailabilityStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface RescueVehicleRepository extends JpaRepository<RescueVehicle, Long> {

    List<RescueVehicle> findByResourceOfferOfferIdOrderByVehicleIdAsc(Long offerId);

    List<RescueVehicle> findByActiveAllocationId(Long allocationId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM RescueVehicle v WHERE v.resourceOffer.offerId = :offerId " +
           "AND v.availabilityStatus = :status AND v.activeAllocationId IS NULL ORDER BY v.vehicleId ASC")
    List<RescueVehicle> findAvailableByOfferIdForUpdate(@Param("offerId") Long offerId,
                                                        @Param("status") VehicleAvailabilityStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM RescueVehicle v WHERE v.vehicleId IN :ids")
    List<RescueVehicle> findByIdsForUpdate(@Param("ids") List<Long> ids);

    long countByResourceOfferOfferIdAndAvailabilityStatus(Long offerId, VehicleAvailabilityStatus status);
}
