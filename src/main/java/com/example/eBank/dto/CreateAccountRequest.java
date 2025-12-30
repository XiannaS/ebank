package com.example.eBank.dto;

import com.example.eBank.enums.AccountType; // Assure-toi d'importer ton Enum
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateAccountRequest {

    @NotNull(message = "L'ID du client est obligatoire")
    private Long clientId;

    @NotNull(message = "Le solde initial est obligatoire")
    @DecimalMin(value = "0.0", inclusive = true, message = "Le solde initial ne peut pas être négatif") // J'ai mis 'inclusive = true' car on peut ouvrir un compte à 0
    private BigDecimal soldeInitial;

    // --- AJOUTS ---

    @NotNull(message = "Le type de compte est obligatoire")
    private AccountType type; // COURANT ou EPARGNE

    // Pas de @NotNull car c'est optionnel (0 par défaut)
    private double decouvert;
}