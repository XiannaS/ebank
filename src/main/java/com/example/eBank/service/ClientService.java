package com.example.eBank.service;

import com.example.eBank.dto.ClientDTO;
import com.example.eBank.dto.CreateClientRequest;
import com.example.eBank.entity.Client;
import com.example.eBank.entity.Role;        // <-- AJOUT
import com.example.eBank.entity.UserAuth;    // <-- AJOUT
import com.example.eBank.repository.ClientRepository;
import com.example.eBank.repository.RoleRepository;      // <-- AJOUT
import com.example.eBank.repository.UserAuthRepository;  // <-- AJOUT
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder; // <-- AJOUT
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.UUID; // Pour générer le mot de passe
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ClientService {

    private final ClientRepository clientRepository;
    // 👇 --- NOUVELLES INJECTIONS ---
    private final UserAuthRepository userAuthRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    // 👆 ----------------------------

    public ClientDTO createClient(CreateClientRequest request) {
        // RG_4: Vérifier l'unicité du numéro d'identité
        if (clientRepository.existsByNumeroIdentite(request.getNumeroIdentite())) {
            throw new RuntimeException("Un client avec ce numéro d'identité existe déjà");
        }

        // RG_6: Vérifier l'unicité de l'email
        if (clientRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Un client avec cet email existe déjà");
        }

        // 1. Création de la fiche Client (Données métier)
        Client client = Client.builder()
                .nom(request.getNom())
                .prenom(request.getPrenom())
                .numeroIdentite(request.getNumeroIdentite())
                .dateNaissance(request.getDateNaissance())
                .email(request.getEmail())
                .adresse(request.getAdresse())
                .build();

        client = clientRepository.save(client);

        // 👇 --- NOUVELLE LOGIQUE POUR RG_7 ---

        // 2. Génération d'un mot de passe aléatoire (ex: 8 premiers caractères d'un UUID)
        String rawPassword = UUID.randomUUID().toString().substring(0, 8);

        // 3. Récupération du rôle CLIENT
        Role clientRole = roleRepository.findByName("CLIENT")
                .orElseThrow(() -> new RuntimeException("Erreur: Role CLIENT non trouvé en base"));

        // 4. Création du compte de connexion (UserAuth)
        UserAuth userAuth = UserAuth.builder()
                .login(request.getEmail()) // Le login est l'email
                .password(passwordEncoder.encode(rawPassword)) // On encode le mot de passe
                .roles(new HashSet<>(Collections.singletonList(clientRole)))
                .build();

        userAuthRepository.save(userAuth);

        // 5. Envoi de l'email (RG_7)
        // On envoie le mot de passe en clair (rawPassword) par mail
        emailService.sendPasswordEmail(client.getEmail(), client.getEmail(), rawPassword);

        // 👆 -----------------------------------

        return toDTO(client);
    }

    // ... Le reste des méthodes (getClientById, updateClient, etc.) ne change pas ...

    public ClientDTO getClientById(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client non trouvé"));
        return toDTO(client);
    }

    public ClientDTO getClientByEmail(String email) {
        Client client = clientRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Client non trouvé"));
        return toDTO(client);
    }

    public List<ClientDTO> getAllClients() {
        return clientRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ClientDTO updateClient(Long id, CreateClientRequest request) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client non trouvé"));

        if (!client.getNumeroIdentite().equals(request.getNumeroIdentite())
                && clientRepository.existsByNumeroIdentite(request.getNumeroIdentite())) {
            throw new RuntimeException("Un client avec ce numéro d'identité existe déjà");
        }

        if (!client.getEmail().equals(request.getEmail())
                && clientRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Un client avec cet email existe déjà");
        }

        client.setNom(request.getNom());
        client.setPrenom(request.getPrenom());
        client.setNumeroIdentite(request.getNumeroIdentite());
        client.setDateNaissance(request.getDateNaissance());
        client.setEmail(request.getEmail());
        client.setAdresse(request.getAdresse());

        client = clientRepository.save(client);
        return toDTO(client);
    }

    public void deleteClient(Long id) {
        if (!clientRepository.existsById(id)) {
            throw new RuntimeException("Client non trouvé");
        }
        // Attention: Idéalement il faut aussi supprimer le UserAuth associé ici
        clientRepository.deleteById(id);
    }

    private ClientDTO toDTO(Client client) {
        return ClientDTO.builder()
                .id(client.getId())
                .nom(client.getNom())
                .prenom(client.getPrenom())
                .numeroIdentite(client.getNumeroIdentite())
                .dateNaissance(client.getDateNaissance())
                .email(client.getEmail())
                .adresse(client.getAdresse())
                .build();
    }
}