package com.example.eBank.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendPasswordEmail(String toEmail, String login, String password) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("ton-email@gmail.com");
        message.setTo(toEmail);
        message.setSubject("Bienvenue chez eBank - Vos identifiants");
        message.setText("Bonjour,\n\n" +
                "Votre compte eBank a été créé avec succès.\n" +
                "Voici vos identifiants de connexion :\n\n" +
                "Identifiant : " + login + "\n" +
                "Mot de passe : " + password + "\n\n" +
                "Veuillez changer votre mot de passe dès votre première connexion.\n\n" +
                "Cordialement,\nL'équipe eBank.");

        mailSender.send(message);
        System.out.println("📧 Email envoyé à " + toEmail);
    }
}