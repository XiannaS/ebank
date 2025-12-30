package com.example.eBank.service;

import com.example.eBank.dto.*;
import com.example.eBank.entity.AccountOperation;
import com.example.eBank.entity.BankAccount;
import com.example.eBank.enums.AccountStatus;
import com.example.eBank.enums.OperationType;
import com.example.eBank.repository.AccountOperationRepository;
import com.example.eBank.repository.BankAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AccountOperationService {

    private final AccountOperationRepository operationRepository;
    private final BankAccountRepository accountRepository;

    // --- 1. DÉPÔT (Verser) ---
    public AccountOperationDTO deposit(DepositRequest request) {
        BankAccount account = accountRepository.findByRib(request.getRib())
                .orElseThrow(() -> new RuntimeException("Compte introuvable"));

        // CORRECTION : On vérifie si le compte n'est PAS ouvert
        if (account.getStatus() != AccountStatus.OUVERT) {
            throw new RuntimeException("Opération refusée : Le compte n'est pas actif (Statut: " + account.getStatus() + ")");
        }

        if (request.getMontant().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Le montant doit être strictement positif");
        }

        account.setSolde(account.getSolde().add(request.getMontant()));
        accountRepository.save(account);

        AccountOperation operation = AccountOperation.builder()
                .type(OperationType.CREDIT)
                .montant(request.getMontant())
                .libelle(request.getLibelle())
                .dateOperation(LocalDateTime.now())
                .compte(account)
                .build();

        return toDTO(operationRepository.save(operation));
    }

    // --- 2. RETRAIT ---
    public AccountOperationDTO withdraw(WithdrawRequest request) {
        BankAccount account = accountRepository.findByRib(request.getRib())
                .orElseThrow(() -> new RuntimeException("Compte introuvable"));

        // CORRECTION : On vérifie si le compte n'est PAS ouvert
        if (account.getStatus() != AccountStatus.OUVERT) {
            throw new RuntimeException("Opération refusée : Le compte n'est pas actif (Statut: " + account.getStatus() + ")");
        }

        if (request.getMontant().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Le montant doit être strictement positif");
        }

        // Vérification du solde (avec prise en compte du découvert autorisé si besoin)
        // Ici logique simple : Solde + Découvert < Montant ?
        BigDecimal soldeDisponible = account.getSolde().add(BigDecimal.valueOf(account.getDecouvert()));

        if (soldeDisponible.compareTo(request.getMontant()) < 0) {
            throw new RuntimeException("Solde insuffisant");
        }

        account.setSolde(account.getSolde().subtract(request.getMontant()));
        accountRepository.save(account);

        AccountOperation operation = AccountOperation.builder()
                .type(OperationType.DEBIT)
                .montant(request.getMontant())
                .libelle(request.getLibelle())
                .dateOperation(LocalDateTime.now())
                .compte(account)
                .build();

        return toDTO(operationRepository.save(operation));
    }

    // --- 3. VIREMENT ---
    public void transfer(TransferRequest request) {
        BankAccount sourceAccount = accountRepository.findByRib(request.getRibSource())
                .orElseThrow(() -> new RuntimeException("Compte source introuvable"));

        BankAccount destAccount = accountRepository.findByRib(request.getRibDestination())
                .orElseThrow(() -> new RuntimeException("Compte destination introuvable"));

        // 🛑 CORRECTION MAJEURE ICI 🛑
        // Avant tu vérifiais "== BLOQUE", maintenant on vérifie "!= OUVERT"

        if (sourceAccount.getStatus() != AccountStatus.OUVERT) {
            throw new RuntimeException("Virement impossible : Le compte source est " + sourceAccount.getStatus());
        }

        if (destAccount.getStatus() != AccountStatus.OUVERT) {
            throw new RuntimeException("Virement impossible : Le compte destinataire est " + destAccount.getStatus());
        }

        // Vérification Montant
        if (request.getMontant().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Le montant doit être positif");
        }

        // Vérification Solde Source
        BigDecimal soldeDispoSource = sourceAccount.getSolde().add(BigDecimal.valueOf(sourceAccount.getDecouvert()));
        if (soldeDispoSource.compareTo(request.getMontant()) < 0) {
            throw new RuntimeException("Solde insuffisant pour le virement");
        }

        // Exécution
        sourceAccount.setSolde(sourceAccount.getSolde().subtract(request.getMontant()));
        destAccount.setSolde(destAccount.getSolde().add(request.getMontant()));

        accountRepository.save(sourceAccount);
        accountRepository.save(destAccount);

        // Création des historiques
        AccountOperation debitOp = AccountOperation.builder()
                .type(OperationType.DEBIT)
                .montant(request.getMontant())
                .libelle("Virement vers " + request.getRibDestination() + " - " + request.getLibelle())
                .dateOperation(LocalDateTime.now())
                .compte(sourceAccount)
                .build();

        AccountOperation creditOp = AccountOperation.builder()
                .type(OperationType.CREDIT)
                .montant(request.getMontant())
                .libelle("Virement de " + request.getRibSource() + " - " + request.getLibelle())
                .dateOperation(LocalDateTime.now())
                .compte(destAccount)
                .build();

        operationRepository.save(debitOp);
        operationRepository.save(creditOp);
    }

    // --- LECTURE ---
    public Page<AccountOperationDTO> getOperationsByAccountId(Long accountId, Pageable pageable) {
        return operationRepository.findByCompteId(accountId, pageable)
                .map(this::toDTO);
    }

    public List<AccountOperationDTO> getOperationsByRib(String rib) {
        BankAccount account = accountRepository.findByRib(rib)
                .orElseThrow(() -> new RuntimeException("Compte non trouvé"));

        return operationRepository.findByCompteId(account.getId(), Pageable.unpaged())
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private AccountOperationDTO toDTO(AccountOperation operation) {
        return AccountOperationDTO.builder()
                .id(operation.getId())
                .type(operation.getType())
                .montant(operation.getMontant())
                .libelle(operation.getLibelle())
                .dateOperation(operation.getDateOperation())
                .compteId(operation.getCompte().getId())
                .compteRib(operation.getCompte().getRib())
                .build();
    }
}