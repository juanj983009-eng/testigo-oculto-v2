package com.testigooculto.transaction_engine.infrastructure.config;
import java.math.BigDecimal;
import java.util.UUID;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.repository.AccountRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final AccountRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Solo sembramos datos si la tabla está vacía para evitar duplicados
        if (repository.count() == 0) {

            // Cuenta de origen para pruebas (Juan)
            Account juan = Account.builder()
                    .id(UUID.fromString("8baeee27-9673-4fb5-ab03-2dd99ce42454"))
                    .ownerName("juan")
                    .password(passwordEncoder.encode("123")) // Cifrado con BCrypt
                    .balance(new BigDecimal("1000.00"))
                    .build();

            // Cuenta de destino para pruebas (Testigo)
            Account testigo = Account.builder()
                    .id(UUID.fromString("c2cebf02-e27c-4a68-af9e-7ad68821b116"))
                    .ownerName("testigo")
                    .password(passwordEncoder.encode("456")) // Cifrado con BCrypt
                    .balance(new BigDecimal("500.00"))
                    .build();

            // Guardamos ambas cuentas en las sombras del sistema
            repository.save(juan);
            repository.save(testigo);

            System.out.println("----------------------------------------------");
            System.out.println("--- MOTOR THALEON: SEEDING COMPLETO ---");
            System.out.println("--- ACCESO ASEGURADO: juan / 123 ---");
            System.out.println("----------------------------------------------");
        }
    }
}