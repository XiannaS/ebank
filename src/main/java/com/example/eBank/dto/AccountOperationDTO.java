package com.example.eBank.dto;

import com.example.eBank.enums.OperationType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountOperationDTO {

    private Long id;
    private OperationType type;
    private BigDecimal montant;
    private String libelle;
    private LocalDateTime dateOperation;
    private Long compteId;
    private String compteRib;
}
