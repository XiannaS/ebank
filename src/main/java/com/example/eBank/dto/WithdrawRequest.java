package com.example.eBank.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WithdrawRequest {
    
    @NotBlank(message = "Le RIB est obligatoire")
    private String rib;
    
    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "0.0", inclusive = false, message = "Le montant doit être supérieur à 0")
    private BigDecimal montant;
    
    @NotBlank(message = "Le libellé est obligatoire")
    private String libelle;
}
