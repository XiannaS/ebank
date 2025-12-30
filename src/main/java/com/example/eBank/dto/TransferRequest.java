package com.example.eBank.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransferRequest {
    
    @NotBlank(message = "Le RIB source est obligatoire")
    private String ribSource;
    
    @NotBlank(message = "Le RIB destination est obligatoire")
    private String ribDestination;
    
    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "0.0", inclusive = false, message = "Le montant doit être supérieur à 0")
    private BigDecimal montant;
    
    @NotBlank(message = "Le libellé est obligatoire")
    private String libelle;
}
