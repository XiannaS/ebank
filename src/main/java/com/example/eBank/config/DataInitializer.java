package com.example.eBank.config;

import com.example.eBank.entity.Role;
import com.example.eBank.entity.UserAuth;
import com.example.eBank.repository.RoleRepository;
import com.example.eBank.repository.UserAuthRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value; // Import nécessaire
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.HashSet;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserAuthRepository userAuthRepository;
    private final PasswordEncoder passwordEncoder;

    // Injection des valeurs depuis application.properties
    @Value("${admin.login}")
    private String adminLogin;

    @Value("${admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) throws Exception {
        // 1. Initialiser les Rôles
        Role clientRole = roleRepository.findByName("CLIENT").orElseGet(() ->
                roleRepository.save(Role.builder().name("CLIENT").build()));

        Role agentRole = roleRepository.findByName("AGENT_GUICHET").orElseGet(() ->
                roleRepository.save(Role.builder().name("AGENT_GUICHET").build()));

        // 2. Créer l'ADMIN s'il n'existe pas
        if (!userAuthRepository.existsByLogin(adminLogin)) {
            UserAuth admin = UserAuth.builder()
                    .login(adminLogin)
                    .password(passwordEncoder.encode(adminPassword)) // On encode la valeur injectée
                    .roles(new HashSet<>(Collections.singletonList(agentRole)))
                    .build();

            userAuthRepository.save(admin);
            System.out.println("✅ Compte Admin initialisé avec le login : " + adminLogin);
        }
    }
}