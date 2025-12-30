package com.example.eBank.service;

import com.example.eBank.dto.BankAccountDTO;
import com.example.eBank.dto.CreateAccountRequest;
import com.example.eBank.entity.BankAccount;
import com.example.eBank.entity.Client;
import com.example.eBank.enums.AccountStatus;
import com.example.eBank.enums.AccountType; // N'oublie pas cet import
import com.example.eBank.repository.BankAccountRepository;
import com.example.eBank.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class BankAccountService {

    private final BankAccountRepository accountRepository;
    private final ClientRepository clientRepository;
    private final Random random = new Random();

    public BankAccountDTO createAccount(CreateAccountRequest request) {
        Client client = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new RuntimeException("Client non trouvé"));

        // RG_5: Générer un RIB unique
        String rib = generateUniqueRIB();

        // Logique métier : Si Epargne, découvert = 0
        double decouvert = (request.getType() == AccountType.EPARGNE) ? 0 : request.getDecouvert();

        BankAccount account = BankAccount.builder()
                .rib(rib)
                .solde(request.getSoldeInitial())
                .createdAt(LocalDateTime.now()) // Ajout de la date de création
                .status(AccountStatus.OUVERT)
                .client(client)
                .type(request.getType())       // Ajout du Type (COURANT/EPARGNE)
                .decouvert(decouvert)          // Ajout du Découvert
                .build();

        account = accountRepository.save(account);
        return toDTO(account);
    }

    // --- LECTURE ---

    public BankAccountDTO getAccountById(Long id) {
        BankAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compte non trouvé"));
        return toDTO(account);
    }

    public BankAccountDTO getAccountByRib(String rib) {
        BankAccount account = accountRepository.findByRib(rib)
                .orElseThrow(() -> new RuntimeException("Compte non trouvé"));
        return toDTO(account);
    }

    public List<BankAccountDTO> getAccountsByClientId(Long clientId) {
        return accountRepository.findByClientId(clientId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<BankAccountDTO> getAllAccounts() {
        return accountRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // --- GESTION STATUT (Simplifiée en une seule méthode générique) ---

    public BankAccountDTO updateStatus(Long id, AccountStatus status) {
        BankAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compte non trouvé"));

        // RG_9: Vérification avant clôture
        if (status == AccountStatus.CLOTURE && account.getSolde().compareTo(BigDecimal.ZERO) != 0) {
            throw new RuntimeException("Le solde doit être à zéro pour clôturer le compte");
        }

        account.setStatus(status);
        return toDTO(accountRepository.save(account));
    }

    // --- UTILITAIRES ---

    private String generateUniqueRIB() {
        String rib;
        do {
            // Génère un RIB aléatoire de 24 chiffres (format standard Marocain par ex)
            // Ici simplifié à 20 comme tu avais fait, mais attention aux collisions
            rib = String.format("%024d", Math.abs(random.nextLong()));
        } while (accountRepository.existsByRib(rib));
        return rib;
    }

    private BankAccountDTO toDTO(BankAccount account) {
        return BankAccountDTO.builder()
                .id(account.getId())
                .rib(account.getRib())
                .solde(account.getSolde())
                .status(account.getStatus())
                .createdAt(account.getCreatedAt())
                // Ajout des nouveaux champs dans le DTO
                .type(account.getType())
                .decouvert(account.getDecouvert())
                // Infos client
                .clientId(account.getClient().getId())
                .clientNom(account.getClient().getNom())
                .clientPrenom(account.getClient().getPrenom())
                .build();
    }
}