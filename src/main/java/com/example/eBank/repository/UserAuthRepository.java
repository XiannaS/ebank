package com.example.eBank.repository;

import com.example.eBank.entity.UserAuth;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserAuthRepository extends JpaRepository<UserAuth, Long> {
    
    Optional<UserAuth> findByLogin(String login);
    
    boolean existsByLogin(String login);
}
