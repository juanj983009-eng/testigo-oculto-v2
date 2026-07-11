package com.testigooculto.transaction_engine.infrastructure.config;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;
import com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence.PodcastEpisodeEntity;
import com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence.SpringDataPodcastEpisodeRepository;
import com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence.SpringDataAccountRepository;
import com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence.SpringDataTransactionRepository;
import com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence.SpringDataAuditLogRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final AccountRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final SpringDataPodcastEpisodeRepository episodeRepository;
    private final SpringDataAccountRepository accountRepositoryJpa;
    private final SpringDataTransactionRepository transactionRepositoryJpa;
    private final SpringDataAuditLogRepository auditLogRepositoryJpa;

    @Value("${app.podcast.storage-dir:./podcast-audio}")
    private String storageDir;

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            System.out.println("----------------------------------------------");
            System.out.println("--- PERSISTENCIA DETECTADA: SEMILLAS PRESERVADAS ---");
            System.out.println("----------------------------------------------");
            return;
        }

        // Reset de semillas limpio
        try {
            auditLogRepositoryJpa.deleteAllInBatch();
            transactionRepositoryJpa.deleteAllInBatch();
            episodeRepository.deleteAllInBatch();
            accountRepositoryJpa.deleteAllInBatch();
            System.out.println("----------------------------------------------");
            System.out.println("--- DB SEED RESET COMPLETADO CON EXITO ---");
            System.out.println("----------------------------------------------");
        } catch (Exception e) {
            System.err.println("Error realizando el reset de base de datos: " + e.getMessage());
        }

        // Cuenta de origen para pruebas (Juan)
        Account juan = Account.builder()
                .id(UUID.fromString("8baeee27-9673-4fb5-ab03-2dd99ce42454"))
                .ownerName("juan")
                .password(passwordEncoder.encode("123"))
                .balance(new BigDecimal("1000.00"))
                .role("USER")
                .build();

        // Cuenta de destino para pruebas (Testigo)
        Account testigo = Account.builder()
                .id(UUID.fromString("c2cebf02-e27c-4a68-af9e-7ad68821b116"))
                .ownerName("testigo")
                .password(passwordEncoder.encode("456"))
                .balance(new BigDecimal("500.00"))
                .role("USER")
                .build();

        // Cuenta de Administrador (admin)
        Account admin = Account.builder()
                .id(UUID.fromString("9caeee27-9673-4fb5-ab03-2dd99ce42454"))
                .ownerName("admin")
                .password(passwordEncoder.encode("admin"))
                .balance(new BigDecimal("9999.00"))
                .role("ADMIN")
                .build();

        repository.save(juan);
        repository.save(testigo);
        repository.save(admin);

        System.out.println("----------------------------------------------");
        System.out.println("--- MOTOR THALEON: SEEDING COMPLETO ---");
        System.out.println("--- ACCESO USUARIO: juan / 123 ---");
        System.out.println("--- ACCESO ADMIN: admin / admin ---");
        System.out.println("----------------------------------------------");

        // Sembramos episodios de podcast de prueba
        String premiumPath = storageDir + "/caso101.mp3";
        createDummyFile(premiumPath);

        PodcastEpisodeEntity premiumEp = PodcastEpisodeEntity.builder()
                .id(UUID.fromString("1a7b61ce-df4c-1b04-c450-8de14a39703b"))
                .title("Caso 101: Voces del Subsuelo")
                .description("La verdad sobre las voces misteriosas del callejón del silencio. Audio inmersivo.")
                .audioPath(premiumPath)
                .cost(new BigDecimal("100.00"))
                .isPremium(true)
                .build();

        String freePath = storageDir + "/caso102.mp3";
        createDummyFile(freePath);

        PodcastEpisodeEntity freeEp = PodcastEpisodeEntity.builder()
                .id(UUID.fromString("b734b07c-b7dc-25d8-345e-b8ee8f8871e8"))
                .title("Caso 102: La Fosa Común")
                .description("Las transmisiones de onda corta captadas desde el búnker abandonado...")
                .audioPath(freePath)
                .cost(BigDecimal.ZERO)
                .isPremium(false)
                .build();

        episodeRepository.save(premiumEp);
        episodeRepository.save(freeEp);

        System.out.println("----------------------------------------------");
        System.out.println("--- PODCAST EPISODES SEED COMPLETE ---");
        System.out.println("----------------------------------------------");

    }

    private void createDummyFile(String pathStr) {
        try {
            Path path = Paths.get(pathStr);
            if (!Files.exists(path.getParent())) {
                Files.createDirectories(path.getParent());
            }
            if (!Files.exists(path)) {
                Files.createFile(path);
            }
        } catch (Exception e) {
            System.err.println("Error creando archivo dummy de podcast: " + e.getMessage());
        }
    }
}