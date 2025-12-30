package com.example.eBank.dto;

import lombok.Data;

@Data
public class ChangePasswordRequest {
    private String login; // Email ou Username envoyé par le front
    private String oldPassword;
    private String newPassword;
}