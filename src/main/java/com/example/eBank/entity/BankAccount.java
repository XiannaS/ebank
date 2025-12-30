package com.example.eBank.entity;

import com.example.eBank.enums.AccountStatus;
import com.example.eBank.enums.AccountType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime; // N'oublie pas cet import
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BankAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String rib;

    @Column(nullable = false)
    private BigDecimal solde;

    // 👇 C'EST LE CHAMP QUI MANQUAIT
    private LocalDateTime createdAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AccountStatus status;

    @Enumerated(EnumType.STRING)
    private AccountType type; // COURANT ou EPARGNE

    private double decouvert; // Ex: 2000.0

    @ManyToOne
    @JoinColumn(name = "client_id")
    private Client client;

    @OneToMany(mappedBy = "compte", cascade = CascadeType.ALL)
    private List<AccountOperation> operations;
}