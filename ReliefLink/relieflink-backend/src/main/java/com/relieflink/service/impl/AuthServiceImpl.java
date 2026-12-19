package com.relieflink.service.impl;

import com.relieflink.dto.AuthResponse;
import com.relieflink.dto.LoginRequest;
import com.relieflink.dto.RegisterRequest;
import com.relieflink.entity.FieldCoordinator;
import com.relieflink.entity.Organization;
import com.relieflink.entity.User;
import com.relieflink.entity.Volunteer;
import com.relieflink.entity.enums.Role;
import com.relieflink.entity.enums.VerificationStatus;
import com.relieflink.exception.BusinessRuleException;
import com.relieflink.exception.ResourceNotFoundException;
import com.relieflink.repository.FieldCoordinatorRepository;
import com.relieflink.repository.OrganizationRepository;
import com.relieflink.repository.UserRepository;
import com.relieflink.repository.VolunteerRepository;
import com.relieflink.security.JwtTokenProvider;
import com.relieflink.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final VolunteerRepository volunteerRepository;
    private final FieldCoordinatorRepository fieldCoordinatorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthServiceImpl(UserRepository userRepository,
                           OrganizationRepository organizationRepository,
                           VolunteerRepository volunteerRepository,
                           FieldCoordinatorRepository fieldCoordinatorRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.volunteerRepository = volunteerRepository;
        this.fieldCoordinatorRepository = fieldCoordinatorRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Override
    @Transactional
    public Map<String, Object> register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessRuleException("An account with this email already exists.");
        }
        if (request.getRole() == Role.ADMIN || request.getRole() == Role.MAIN_COORDINATOR || request.getRole() == Role.FIELD_COORDINATOR) {
            throw new BusinessRuleException("Coordinator and Admin accounts are provisioned by system administrators.");
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(request.getRole());
        user.setArea(request.getArea());
        user.setEmailVerified(false);
        String token = UUID.randomUUID().toString();
        user.setVerificationToken(token);

        if (request.getRole() == Role.COMMUNITY_USER) {
            FieldCoordinator fc = null;
            List<FieldCoordinator> active = fieldCoordinatorRepository.findByActiveTrue();
            if (active.isEmpty()) {
                active = fieldCoordinatorRepository.findAll();
            }
            if (request.getArea() != null && !request.getArea().isBlank()) {
                String normalized = request.getArea().trim().toLowerCase();
                fc = active.stream()
                        .filter(c -> c.getAssignedArea() != null && c.getAssignedArea().trim().equalsIgnoreCase(request.getArea().trim()))
                        .findFirst()
                        .orElseGet(() -> active.stream()
                                .filter(c -> c.getAssignedArea() != null &&
                                        (normalized.contains(c.getAssignedArea().trim().toLowerCase()) ||
                                         c.getAssignedArea().trim().toLowerCase().contains(normalized)))
                                .findFirst()
                                .orElse(null));
            }
            if (fc == null) {
                fc = active.stream().findFirst().orElse(null);
            }
            user.setAssignedCoordinator(fc);
        }

        User savedUser = userRepository.save(user);

        if (request.getRole() == Role.ORGANIZATION) {
            if (request.getRegistrationNumber() == null || request.getRegistrationNumber().isBlank()) {
                throw new BusinessRuleException("Official registration number (NIT / Govt ID) is required for organizations.");
            }
            if (organizationRepository.existsByRegistrationNumber(request.getRegistrationNumber().trim())) {
                throw new BusinessRuleException("An organization with this registration number is already registered.");
            }
            Organization org = new Organization();
            org.setUser(savedUser);
            org.setOrganizationName(request.getOrganizationName() != null ? request.getOrganizationName() : request.getFullName());
            org.setRegistrationNumber(request.getRegistrationNumber().trim());
            org.setOrganizationType(request.getOrganizationType() != null ? request.getOrganizationType() : "Relief NGO");
            org.setAddress(request.getAddress() != null ? request.getAddress() : "Not provided");
            org.setContactPerson(request.getContactPerson() != null ? request.getContactPerson() : request.getFullName());
            org.setVerificationStatus(VerificationStatus.PENDING);
            organizationRepository.save(org);
        } else if (request.getRole() == Role.VOLUNTEER) {
            Volunteer volunteer = new Volunteer();
            volunteer.setUser(savedUser);
            volunteer.setSkills(request.getSkills() != null && !request.getSkills().isBlank() ? request.getSkills() : "General Relief Logistics");
            volunteer.setAssignedArea(request.getArea());
            volunteer.setVehicleType(request.getVehicleType() != null ? request.getVehicleType() : "Utility Vehicle");
            volunteer.setEmergencyContact(request.getEmergencyContact() != null ? request.getEmergencyContact() : request.getPhone());
            volunteerRepository.save(volunteer);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("message", "Registration successful. Please verify your email before signing in.");
        result.put("email", savedUser.getEmail());
        result.put("verificationToken", token);
        result.put("role", savedUser.getRole().name());
        return result;
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BusinessRuleException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessRuleException("Invalid email or password.");
        }
        if (!user.isEmailVerified()) {
            throw new BusinessRuleException("Email address is not verified yet. Please complete email verification.");
        }

        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getUserId());
        return buildAuthResponse(user, token);
    }

    @Override
    @Transactional
    public Map<String, Object> verifyEmail(String tokenOrEmail) {
        User user = userRepository.findByVerificationToken(tokenOrEmail)
                .or(() -> userRepository.findByEmail(tokenOrEmail.trim().toLowerCase()))
                .orElseThrow(() -> new ResourceNotFoundException("Verification token or email not found."));

        user.setEmailVerified(true);
        user.setVerificationToken(null);
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Email verified successfully.");
        response.put("email", user.getEmail());
        response.put("emailVerified", true);
        return response;
    }

    @Override
    public AuthResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        return buildAuthResponse(user, null);
    }

    private AuthResponse buildAuthResponse(User user, String token) {
        AuthResponse res = new AuthResponse();
        res.setToken(token);
        res.setUserId(user.getUserId());
        res.setFullName(user.getFullName());
        res.setEmail(user.getEmail());
        res.setRole(user.getRole().name());
        res.setArea(user.getArea());
        res.setEmailVerified(user.isEmailVerified());

        if (user.getRole() == Role.ORGANIZATION) {
            organizationRepository.findByUserUserId(user.getUserId())
                    .ifPresent(org -> res.setVerificationStatus(org.getVerificationStatus().name()));
        }
        if (user.getAssignedCoordinator() != null) {
            res.setAssignedCoordinatorId(user.getAssignedCoordinator().getCoordinatorId());
            res.setAssignedCoordinatorName(user.getAssignedCoordinator().getUser().getFullName());
        }
        return res;
    }
}
