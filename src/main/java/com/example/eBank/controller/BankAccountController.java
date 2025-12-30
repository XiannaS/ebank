package com.example.eBank.controller;

import com.example.eBank.dto.BankAccountDTO;
import com.example.eBank.dto.CreateAccountRequest;
import com.example.eBank.enums.AccountStatus; // N'oublie pas l'import de l'Enum
import com.example.eBank.service.BankAccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BankAccountController {

    private final BankAccountService accountService;

    // 1. CRÉATION
    @PostMapping
    @PreAuthorize("hasRole('AGENT_GUICHET')")
    public ResponseEntity<?> createAccount(@Valid @RequestBody CreateAccountRequest request) {
        try {
            BankAccountDTO account = accountService.createAccount(request);
            return ResponseEntity.ok(account);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 2. LECTURE PAR ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<?> getAccountById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(accountService.getAccountById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 3. LECTURE PAR RIB
    @GetMapping("/rib/{rib}")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<?> getAccountByRib(@PathVariable String rib) {
        try {
            return ResponseEntity.ok(accountService.getAccountByRib(rib));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 4. LISTE PAR CLIENT
    @GetMapping("/client/{clientId}")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<List<BankAccountDTO>> getAccountsByClientId(@PathVariable Long clientId) {
        return ResponseEntity.ok(accountService.getAccountsByClientId(clientId));
    }

    // 5. TOUS LES COMPTES (Pour l'Agent Dashboard)
    @GetMapping
    @PreAuthorize("hasRole('AGENT_GUICHET')")
    public ResponseEntity<List<BankAccountDTO>> getAllAccounts() {
        return ResponseEntity.ok(accountService.getAllAccounts());
    }

    // 6. CHANGER LE STATUT (Remplace block/unblock/close)
    // Cette méthode correspond à ce que le Frontend Agent envoie
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('AGENT_GUICHET')")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam AccountStatus status) {
        try {
            // Appel de la méthode générique du Service
            BankAccountDTO account = accountService.updateStatus(id, status);
            return ResponseEntity.ok(account);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}