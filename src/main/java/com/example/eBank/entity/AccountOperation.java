package com.example.eBank.entity;

import com.example.eBank.enums.OperationType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountOperation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OperationType type; // DEBIT ou CREDIT

    @Column(nullable = false)
    private BigDecimal montant;

    @Column(nullable = false)
    private String libelle;

    @Column(nullable = false)
    private LocalDateTime dateOperation;

    @ManyToOne
    @JoinColumn(name = "compte_id")
    private BankAccount compte;
}
