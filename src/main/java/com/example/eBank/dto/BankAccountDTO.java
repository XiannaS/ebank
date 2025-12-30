package com.example.eBank.dto;

import com.example.eBank.enums.AccountStatus;
import com.example.eBank.enums.AccountType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BankAccountDTO {

    private Long id;
    private String rib;
    private BigDecimal solde;
    private AccountStatus status;
    private Long clientId;
    private String clientNom;
    private String clientPrenom;
    private LocalDateTime createdAt;
    private AccountType type;
    private double decouvert;
}
