package com.example.eBank.repository;

import com.example.eBank.entity.BankAccount;
import com.example.eBank.entity.Client;
import com.example.eBank.enums.AccountStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {
    
    Optional<BankAccount> findByRib(String rib);
    
    List<BankAccount> findByClient(Client client);
    
    List<BankAccount> findByClientId(Long clientId);
    
    List<BankAccount> findByStatus(AccountStatus status);
    
    boolean existsByRib(String rib);
}
