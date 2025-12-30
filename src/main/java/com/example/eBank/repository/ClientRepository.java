package com.example.eBank.repository;

import com.example.eBank.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {
    
    Optional<Client> findByEmail(String email);
    
    Optional<Client> findByNumeroIdentite(String numeroIdentite);
    
    boolean existsByEmail(String email);
    
    boolean existsByNumeroIdentite(String numeroIdentite);
}
