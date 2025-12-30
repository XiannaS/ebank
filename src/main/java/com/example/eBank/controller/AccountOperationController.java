package com.example.eBank.controller;

import com.example.eBank.dto.*;
import com.example.eBank.service.AccountOperationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/operations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Permet au Frontend React de communiquer
public class AccountOperationController {

    private final AccountOperationService operationService;

    @PostMapping("/deposit")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<?> deposit(@Valid @RequestBody DepositRequest request) {
        try {
            return ResponseEntity.ok(operationService.deposit(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/withdraw")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<?> withdraw(@Valid @RequestBody WithdrawRequest request) {
        try {
            return ResponseEntity.ok(operationService.withdraw(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/transfer")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<?> transfer(@Valid @RequestBody TransferRequest request) {
        try {
            operationService.transfer(request);
            return ResponseEntity.ok("Virement effectué avec succès");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/account/{accountId}")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<Page<AccountOperationDTO>> getOperationsByAccountId(
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Page<AccountOperationDTO> operations = operationService.getOperationsByAccountId(
                accountId,
                PageRequest.of(page, size)
        );
        return ResponseEntity.ok(operations);
    }

    @GetMapping("/rib/{rib}")
    @PreAuthorize("hasAnyRole('CLIENT', 'AGENT_GUICHET')")
    public ResponseEntity<?> getOperationsByRib(@PathVariable String rib) {
        try {
            return ResponseEntity.ok(operationService.getOperationsByRib(rib));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}