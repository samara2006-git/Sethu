package com.relieflink.service;

import com.relieflink.dto.AuthResponse;
import com.relieflink.dto.LoginRequest;
import com.relieflink.dto.RegisterRequest;
import java.util.Map;

public interface AuthService {
    Map<String, Object> register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    Map<String, Object> verifyEmail(String tokenOrEmail);
    AuthResponse getCurrentUser(String email);
}
