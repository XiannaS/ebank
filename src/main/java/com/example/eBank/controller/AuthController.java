package com.example.eBank.controller;

import com.example.eBank.dto.LoginRequest;
import com.example.eBank.dto.LoginResponse;
import com.example.eBank.dto.RegisterRequest;
import com.example.eBank.entity.UserAuth;
import com.example.eBank.security.JwtTokenProvider;
import com.example.eBank.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            UserAuth user = authService.register(request);
            return ResponseEntity.ok("Utilisateur créé avec succès: " + user.getLogin());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getLogin(),
                            request.getPassword()
                    )
            );

            String token = jwtTokenProvider.generateToken(authentication);
            Set<String> roles = authService.getUserRoles(request.getLogin());

            LoginResponse response = LoginResponse.builder()
                    .token(token)
                    .login(request.getLogin())
                    .roles(roles)
                    .build();

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Login ou mot de passe incorrect");
        }
    }
}
