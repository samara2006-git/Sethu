package com.relieflink.config;

import com.relieflink.entity.CommunityRequest;
import com.relieflink.entity.FieldCoordinator;
import com.relieflink.entity.MainCoordinator;
import com.relieflink.entity.User;
import com.relieflink.entity.enums.RequestStatus;
import com.relieflink.entity.enums.Role;
import com.relieflink.repository.CommunityRequestRepository;
import com.relieflink.repository.FieldCoordinatorRepository;
import com.relieflink.repository.MainCoordinatorRepository;
import com.relieflink.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Replaces the well-known SQL placeholder BCrypt hash (which encodes "password")
 * on seeded @relieflink.org demo accounts with a freshly encoded BCrypt hash for
 * the documented demo password, ensures the 4 standard area Field Coordinators
 * exist in MySQL without overwriting custom accounts, and promotes any legacy
 * unescalated VERIFIED Community_Request records into VERIFIED_AND_ESCALATED.
 */
@Component
public class DemoPasswordMigrationRunner implements CommandLineRunner {

    private static final String PLACEHOLDER_HASH =
            "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

    private record SeedFieldCoordinator(String fullName, String email, String phone, String area, String office) {}

    private static final List<SeedFieldCoordinator> SEED_COORDINATORS = List.of(
            new SeedFieldCoordinator("Priya Nair", "field.north@relieflink.org", "+1-555-0102", "North River Basin", "North Civic Annex, Sector 4"),
            new SeedFieldCoordinator("David Morales", "field.east@relieflink.org", "+1-555-0103", "East Valley District", "East Valley Community Hall"),
            new SeedFieldCoordinator("Hannah Brooks", "field.south@relieflink.org", "+1-555-0104", "South Valley District", "South Valley Municipal Station"),
            new SeedFieldCoordinator("Marcus Chen", "field.central@relieflink.org", "+1-555-0105", "Central District", "Central District Civic Center")
    );

    private final UserRepository userRepository;
    private final FieldCoordinatorRepository fieldCoordinatorRepository;
    private final MainCoordinatorRepository mainCoordinatorRepository;
    private final CommunityRequestRepository requestRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${relieflink.seed.demo-passwords:true}")
    private boolean seedDemoPasswords;

    @Value("${relieflink.demo.password:Relief@2026}")
    private String demoPassword;

    public DemoPasswordMigrationRunner(UserRepository userRepository,
                                       FieldCoordinatorRepository fieldCoordinatorRepository,
                                       MainCoordinatorRepository mainCoordinatorRepository,
                                       CommunityRequestRepository requestRepository,
                                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.fieldCoordinatorRepository = fieldCoordinatorRepository;
        this.mainCoordinatorRepository = mainCoordinatorRepository;
        this.requestRepository = requestRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // Ensure legacy unlinked VERIFIED requests remain visible to the Main Coordinator
        List<CommunityRequest> legacyVerified = requestRepository.findByStatusOrderBySubmissionDateDesc(RequestStatus.VERIFIED);
        for (CommunityRequest req : legacyVerified) {
            if (req.getAidNeed() == null) {
                LocalDateTime now = LocalDateTime.now();
                if (!"ESCALATED".equalsIgnoreCase(req.getEscalationStatus())) {
                    req.setEscalationStatus("ESCALATED");
                }
                if (req.getVerifiedAt() == null) req.setVerifiedAt(now);
                if (req.getEscalatedAt() == null) req.setEscalatedAt(req.getVerifiedAt());
                requestRepository.save(req);
            }
        }

        if (!seedDemoPasswords) {
            return;
        }
        String encoded = passwordEncoder.encode(demoPassword);

        // 1. Replace placeholder hashes on seeded @relieflink.org accounts
        List<User> users = userRepository.findAll();
        for (User user : users) {
            String email = user.getEmail();
            String currentHash = user.getPasswordHash();
            if (email != null && email.toLowerCase().endsWith("@relieflink.org")
                    && PLACEHOLDER_HASH.equals(currentHash)) {
                user.setPasswordHash(encoded);
                userRepository.save(user);
            }
        }

        // 2. Ensure all 4 standard area Field Coordinators exist
        MainCoordinator mainCoordinator = mainCoordinatorRepository.findAll().stream().findFirst().orElse(null);
        if (mainCoordinator == null) {
            return;
        }

        // Rename legacy "East Coastal Ward" mapping to "East Valley District" if present
        fieldCoordinatorRepository.findByAssignedAreaIgnoreCase("East Coastal Ward").ifPresent(fc -> {
            if (fieldCoordinatorRepository.findByAssignedAreaIgnoreCase("East Valley District").isEmpty()) {
                fc.setAssignedArea("East Valley District");
                fc.setOfficeLocation("East Valley Community Hall");
                fieldCoordinatorRepository.save(fc);
            }
            User fcUser = fc.getUser();
            if (fcUser != null && "East Coastal Ward".equalsIgnoreCase(fcUser.getArea())) {
                fcUser.setArea("East Valley District");
                userRepository.save(fcUser);
            }
        });

        for (SeedFieldCoordinator seed : SEED_COORDINATORS) {
            User fcUser = userRepository.findByEmail(seed.email()).orElseGet(() -> {
                User u = new User();
                u.setFullName(seed.fullName());
                u.setEmail(seed.email());
                u.setPasswordHash(encoded);
                u.setPhone(seed.phone());
                u.setRole(Role.FIELD_COORDINATOR);
                u.setArea(seed.area());
                u.setEmailVerified(true);
                return userRepository.save(u);
            });

            if (fieldCoordinatorRepository.findByUserUserId(fcUser.getUserId()).isEmpty()
                    && fieldCoordinatorRepository.findByAssignedAreaIgnoreCase(seed.area()).isEmpty()) {
                FieldCoordinator fc = new FieldCoordinator();
                fc.setUser(fcUser);
                fc.setMainCoordinator(mainCoordinator);
                fc.setAssignedArea(seed.area());
                fc.setOfficeLocation(seed.office());
                fc.setActive(true);
                fieldCoordinatorRepository.save(fc);
            }
        }
    }
}

