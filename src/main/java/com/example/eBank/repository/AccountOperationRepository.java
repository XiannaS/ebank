package com.example.eBank.repository;

import com.example.eBank.entity.AccountOperation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AccountOperationRepository extends JpaRepository<AccountOperation, Long> {

    // Cette méthode supporte la pagination (Pageable) et retourne une Page
    Page<AccountOperation> findByCompteId(Long compteId, Pageable pageable);

    // Cette méthode (si tu l'utilises ailleurs sans pagination) retourne une Liste
    List<AccountOperation> findByCompteId(Long compteId);
}