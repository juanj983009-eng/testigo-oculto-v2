package com.testigooculto.transaction_engine.infrastructure.rest;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.PodcastEpisodeRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.TransactionRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.PodcastEpisodeUnlockRepository;
import com.testigooculto.transaction_engine.domain.exception.AccountNotFoundException;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final PodcastEpisodeUnlockRepository unlockRepository;
    private final PodcastEpisodeRepository episodeRepository;

    @GetMapping("/metrics")
    public ResponseEntity<Map<String, Object>> getMetrics() {
        BigDecimal totalEssence = accountRepository.findAll().stream()
                .map(Account::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalUsers", accountRepository.count());
        metrics.put("totalEssence", totalEssence);
        metrics.put("totalTransactions", transactionRepository.count());
        metrics.put("totalUnlocks", unlockRepository.count());

        return ResponseEntity.ok(metrics);
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserResponse>> getUsers() {
        List<AdminUserResponse> users = accountRepository.findAll().stream()
                .map(acc -> new AdminUserResponse(
                        acc.getId(),
                        acc.getOwnerName(),
                        acc.getRole(),
                        "Online",
                        acc.getStatus()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PostMapping("/users/{id}/toggle-status")
    public ResponseEntity<Void> toggleUserStatus(@PathVariable UUID id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new AccountNotFoundException("Usuario no encontrado con ID: " + id));

        String newStatus = "ACTIVO".equalsIgnoreCase(account.getStatus()) ? "SUSPENDIDO" : "ACTIVO";
        Account updated = Account.builder()
                .id(account.getId())
                .ownerName(account.getOwnerName())
                .password(account.getPassword())
                .balance(account.getBalance())
                .version(account.getVersion())
                .role(account.getRole())
                .status(newStatus)
                .build();

        accountRepository.save(updated);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/episodes/{id}")
    public ResponseEntity<Void> updateEpisode(
            @PathVariable UUID id,
            @RequestBody EpisodeUpdateRequest request) {
        var episode = episodeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Episodio no encontrado con ID: " + id));
        var updated = com.testigooculto.transaction_engine.domain.model.PodcastEpisode.builder()
                .id(episode.getId())
                .title(episode.getTitle())
                .description(episode.getDescription())
                .audioPath(episode.getAudioPath())
                .cost(request.cost())
                .isPremium(request.isPremium())
                .build();
        episodeRepository.update(updated);
        return ResponseEntity.ok().build();
    }

    public record AdminUserResponse(
            UUID id,
            String username,
            String role,
            String lastSeen,
            String status
    ) {}

    public record EpisodeUpdateRequest(
            java.math.BigDecimal cost,
            boolean isPremium
    ) {}
}
