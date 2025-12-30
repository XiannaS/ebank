package com.example.eBank.dto;

import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClientDTO {

    private Long id;
    private String nom;
    private String prenom;
    private String numeroIdentite;
    private LocalDate dateNaissance;
    private String email;
    private String adresse;
}
