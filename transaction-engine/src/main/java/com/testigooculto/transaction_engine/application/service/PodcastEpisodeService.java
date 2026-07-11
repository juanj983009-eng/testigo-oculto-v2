package com.testigooculto.transaction_engine.application.service;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.testigooculto.transaction_engine.domain.model.PodcastEpisode;
import com.testigooculto.transaction_engine.domain.ports.outbound.PodcastEpisodeRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.EpisodeStorageService;
import com.testigooculto.transaction_engine.domain.ports.outbound.AuditLogRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.PodcastEpisodeUnlockRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.TransactionRepository;
import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.model.Transaction;
import com.testigooculto.transaction_engine.domain.exception.AccountNotFoundException;
import com.testigooculto.transaction_engine.domain.exception.InsufficientBalanceException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PodcastEpisodeService {

    private final PodcastEpisodeRepository episodeRepository;
    private final EpisodeStorageService storageService;
    private final AuditLogRepository auditLogRepository;
    private final AccountRepository accountRepository;
    private final PodcastEpisodeUnlockRepository episodeUnlockRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public PodcastEpisode createEpisode(String title, String description, BigDecimal cost, boolean isPremium, String filename, InputStream audioStream, String username, String ipAddress) {
        // 1. Guardar archivo físico
        String audioPath = storageService.store(filename, audioStream);

        // 2. Crear modelo de dominio
        PodcastEpisode episode = PodcastEpisode.builder()
                .id(UUID.randomUUID())
                .title(title)
                .description(description)
                .audioPath(audioPath)
                .cost(cost)
                .isPremium(isPremium)
                .build();

        // 3. Persistir en base de datos
        PodcastEpisode saved = episodeRepository.save(episode);

        // 4. Registrar auditoría inmutable
        auditLogRepository.log(saved.getId(), username, "EPISODE_UPLOAD", saved.getCost(), ipAddress);

        return saved;
      }

      @Transactional
      public void unlockEpisode(String username, UUID episodeId) {
          // 1. Validar existencia del comprador (bloqueo pesimista)
          Account buyer = accountRepository.findByOwnerNameForUpdate(username)
                  .orElseThrow(() -> new AccountNotFoundException("La cuenta del comprador no existe."));

          // 2. Validar existencia del episodio
          PodcastEpisode episode = getEpisodeById(episodeId);

          // 3. Validar saldo
          if (buyer.getBalance().compareTo(episode.getCost()) < 0) {
              throw new InsufficientBalanceException("Saldo insuficiente de esencia.");
          }

          // 4. Descontar el monto de forma directa
          if (episode.getCost().compareTo(BigDecimal.ZERO) > 0) {
              buyer.withdraw(episode.getCost());
              accountRepository.save(buyer);
          }

          // 5. Guardar registro de desbloqueo
          episodeUnlockRepository.save(buyer.getId(), episodeId);

          // 6. Registrar auditoría
          auditLogRepository.log(episodeId, username, "EPISODE_UNLOCK", episode.getCost(), "127.0.0.1");
      }

      @Transactional
      public boolean isEpisodeUnlocked(String username, UUID episodeId) {
          PodcastEpisode episode = getEpisodeById(episodeId);
          if (!episode.isPremium()) {
              return true;
          }
          Account user = accountRepository.findByOwnerName(username)
                  .orElseThrow(() -> new AccountNotFoundException("La cuenta del usuario no existe."));
          if ("ADMIN".equalsIgnoreCase(user.getRole())) {
              boolean alreadyLogged = transactionRepository.existsByAccountIdAndToAccountId(user.getId(), episodeId);
              if (!alreadyLogged) {
                  Transaction auditRecord = Transaction.builder()
                          .account(user)
                          .toAccountId(episodeId)
                          .amount(BigDecimal.ZERO)
                          .createdAt(java.time.LocalDateTime.now())
                          .build();
                  transactionRepository.save(auditRecord);
              }
              return true;
          }
          return episodeUnlockRepository.isEpisodeUnlocked(user.getId(), episodeId);
      }

      @Transactional(readOnly = true)
      public List<PodcastEpisode> getAllEpisodes(String username) {
          List<PodcastEpisode> episodes = episodeRepository.findAll();
          if (username == null) {
              return episodes;
          }
          Account user = accountRepository.findByOwnerName(username).orElse(null);
          if (user == null) {
              return episodes;
          }
          return episodes.stream()
                  .map(ep -> {
                      boolean unlocked = !ep.isPremium() 
                              || "ADMIN".equalsIgnoreCase(user.getRole()) 
                              || episodeUnlockRepository.isEpisodeUnlocked(user.getId(), ep.getId());
                      return PodcastEpisode.builder()
                              .id(ep.getId())
                              .title(ep.getTitle())
                              .description(ep.getDescription())
                              .audioPath(ep.getAudioPath())
                              .cost(ep.getCost())
                              .isPremium(ep.isPremium())
                              .unlocked(unlocked)
                              .build();
                  })
                  .toList();
      }

      public PodcastEpisode getEpisodeById(UUID id) {
          return episodeRepository.findById(id)
                  .orElseThrow(() -> new RuntimeException("Episodio no encontrado con ID: " + id));
      }
}
