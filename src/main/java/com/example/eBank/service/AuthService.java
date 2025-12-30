package com.example.eBank.service;

import com.example.eBank.dto.ChangePasswordRequest;
import com.example.eBank.dto.RegisterRequest;
import com.example.eBank.entity.Role;
import com.example.eBank.entity.UserAuth;
import com.example.eBank.repository.RoleRepository;
import com.example.eBank.repository.UserAuthRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserAuthRepository userAuthRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserAuth register(RegisterRequest request) {
        // RG_2: Vérifier l'unicité du login
        if (userAuthRepository.existsByLogin(request.getLogin())) {
            throw new RuntimeException("Ce login existe déjà");
        }

        // RG_1: Crypter le mot de passe
        String encodedPassword = passwordEncoder.encode(request.getPassword());

        // Récupérer les rôles
        Set<Role> roles = new HashSet<>();
        if (request.getRoles() != null && !request.getRoles().isEmpty()) {
            for (String roleName : request.getRoles()) {
                Role role = roleRepository.findByName(roleName)
                        .orElseThrow(() -> new RuntimeException("Rôle non trouvé: " + roleName));
                roles.add(role);
            }
        } else {
            // RG_3: Par défaut, attribuer le rôle CLIENT
            Role clientRole = roleRepository.findByName("CLIENT")
                    .orElseThrow(() -> new RuntimeException("Rôle CLIENT non trouvé"));
            roles.add(clientRole);
        }

        UserAuth user = UserAuth.builder()
                .login(request.getLogin())
                .password(encodedPassword)
                .roles(roles)
                .build();

        return userAuthRepository.save(user);
    }

    public UserAuth getUserByLogin(String login) {
        return userAuthRepository.findByLogin(login)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    public Set<String> getUserRoles(String login) {
        UserAuth user = getUserByLogin(login);
        return user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet());
    }

    // --- CORRECTION DE LA MÉTHODE CHANGEPASSWORD ---
    public void changePassword(ChangePasswordRequest request) {
        // 1. On cherche l'utilisateur dans la table d'authentification (UserAuth) via son login
        UserAuth user = userAuthRepository.findByLogin(request.getLogin())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        // 2. On vérifie si l'ANCIEN mot de passe correspond à celui en base
        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new RuntimeException("L'ancien mot de passe est incorrect !");
        }

        // 3. On hache (crypte) le NOUVEAU mot de passe et on sauvegarde l'entité UserAuth
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userAuthRepository.save(user);
    }
}