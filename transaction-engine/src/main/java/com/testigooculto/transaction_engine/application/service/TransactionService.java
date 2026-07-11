package com.testigooculto.transaction_engine.application.service;

import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import io.github.resilience4j.retry.annotation.Retry;

import com.testigooculto.transaction_engine.application.dto.TransactionResponseDTO;
import com.testigooculto.transaction_engine.domain.exception.AccountNotFoundException;
import com.testigooculto.transaction_engine.domain.exception.BusinessException;
import com.testigooculto.transaction_engine.domain.exception.InsufficientBalanceException;
import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.model.Transaction;
import com.testigooculto.transaction_engine.domain.model.PodcastEpisode;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.TransactionRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.AuditLogRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.PodcastEpisodeRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TransactionService {

        private final AccountRepository accountRepository;
        private final TransactionRepository transactionRepository;
        private final AuditLogRepository auditLogRepository;
        private final PodcastEpisodeRepository podcastEpisodeRepository;
        private final PodcastEpisodeService podcastEpisodeService;

        @Transactional(readOnly = true)
        public Page<TransactionResponseDTO> getHistory(String ownerName, Pageable pageable) {
                // 1. Resolver el usuario autenticado → su cuenta
                Account owner = accountRepository.findByOwnerName(ownerName)
                                .orElseThrow(() -> new AccountNotFoundException(
                                                 "No se encontró una cuenta asociada al usuario: " + ownerName));

                // 2. Filtrar solo las transacciones donde el usuario es origen O destino de forma paginada
                Page<Transaction> transactions = transactionRepository
                                .findAllByAccountIdOrToAccountIdOrderByCreatedAtDesc(owner.getId(), owner.getId(), pageable);

                // 3. Mapear las entidades a DTOs procesando la lógica de negocio (Tipo y Contraparte)
                return transactions.map(t -> {
                        boolean isEgreso = t.getAccount().getId().equals(owner.getId());
                        String type = isEgreso ? "EGRESO" : "INGRESO";
                        
                        String counterpartName;
                        if (isEgreso) {
                                var episodeOpt = podcastEpisodeRepository.findById(t.getToAccountId());
                                if (episodeOpt.isPresent()) {
                                        counterpartName = episodeOpt.get().getTitle();
                                } else if (t.getToAccount() != null) {
                                        counterpartName = t.getToAccount().getOwnerName();
                                } else {
                                        counterpartName = "Episodio Desbloqueado";
                                }
                        } else {
                                counterpartName = t.getAccount().getOwnerName();
                        }

                        return TransactionResponseDTO.builder()
                                        .id(t.getId())
                                        .toAccountId(t.getToAccountId())
                                        .amount(t.getAmount())
                                        .createdAt(t.getCreatedAt())
                                        .counterpartName(counterpartName)
                                        .type(type)
                                        .build();
                });
        }

        @Transactional(isolation = Isolation.READ_COMMITTED)
        @Retry(name = "transferRetry", fallbackMethod = "transferFallback")
        public void transfer(String senderUsername, UUID toId, BigDecimal amount) {
                // 0. Validaciones de entrada estrictas (fail-fast)
                boolean isEpisode = podcastEpisodeRepository.findById(toId).isPresent();
                if (amount == null || (isEpisode ? amount.compareTo(BigDecimal.ZERO) < 0 : amount.compareTo(BigDecimal.ZERO) <= 0)) {
                        throw new BusinessException(
                                         "El monto de la transferencia debe ser mayor a cero. La esencia no fluye en el vacío.");
                }

                // 0.5. Si el destinatario es un episodio de podcast, ejecutamos el flujo de desbloqueo
                PodcastEpisode episode = podcastEpisodeRepository.findById(toId).orElse(null);
                if (episode != null) {
                        BigDecimal cost = episode.getCost();
                        podcastEpisodeService.unlockEpisode(senderUsername, toId);

                        // Registrar la transacción para mantener el historial del frontend
                        Account sender = accountRepository.findByOwnerNameForUpdate(senderUsername)
                                        .orElseThrow(() -> new AccountNotFoundException("La cuenta del comprador no existe."));

                        Transaction record = Transaction.builder()
                                        .account(sender)
                                        .toAccountId(toId)
                                        .amount(cost)
                                        .build();

                        transactionRepository.save(record);
                        return;
                }

                // 1. Obtener la cuenta origen sin bloquear para extraer el ID
                Account senderInfo = accountRepository.findByOwnerName(senderUsername)
                                .orElseThrow(() -> new AccountNotFoundException(
                                                 "La cuenta de origen no existe en las sombras."));

                UUID senderId = senderInfo.getId();
                if (senderId.equals(toId)) {
                        throw new BusinessException(
                                         "El emisor y el receptor no pueden ser la misma cuenta. No puedes transferirte a ti mismo.");
                }

                // 2. Adquirir bloqueos pesimistas en orden determinista de ID para evitar Deadlocks
                Account sender;
                Account receiver;
                if (senderId.compareTo(toId) < 0) {
                        sender = accountRepository.findByIdForUpdate(senderId)
                                        .orElseThrow(() -> new AccountNotFoundException(
                                                         "La cuenta de origen no existe en las sombras."));
                        receiver = accountRepository.findByIdForUpdate(toId)
                                        .orElseThrow(() -> new AccountNotFoundException(
                                                         "La cuenta de destino se ha desvanecido o no existe."));
                } else {
                        receiver = accountRepository.findByIdForUpdate(toId)
                                        .orElseThrow(() -> new AccountNotFoundException(
                                                         "La cuenta de destino se ha desvanecido o no existe."));
                        sender = accountRepository.findByIdForUpdate(senderId)
                                        .orElseThrow(() -> new AccountNotFoundException(
                                                         "La cuenta de origen no existe en las sombras."));
                }

                // 3. REGLA DE NEGOCIO: Validación de saldo
                if (sender.getBalance().compareTo(amount) < 0) {
                        throw new InsufficientBalanceException(
                                         "Saldo insuficiente. No tienes suficiente esencia para esta transferencia.");
                }

                // 4. Ejecución de la lógica
                sender.withdraw(amount);
                receiver.deposit(amount);

                // 5. Persistencia
                accountRepository.save(sender);
                accountRepository.save(receiver);

                Transaction record = Transaction.builder()
                                .account(sender)
                                .toAccountId(toId)
                                .amount(amount)
                                .build();

                Transaction savedTx = transactionRepository.save(record);

                // Log audit logs (DEBIT and CREDIT)
                auditLogRepository.log(savedTx.getId(), senderUsername, "DEBIT", amount, "127.0.0.1");
                auditLogRepository.log(savedTx.getId(), receiver.getOwnerName(), "CREDIT", amount, "127.0.0.1");
        }

        // Fallback method
        public void transferFallback(String senderUsername, UUID toId, BigDecimal amount, Exception ex) {
                // Log the final ERROR to the audit log in a separate transaction
                auditLogRepository.log(null, senderUsername, "ERROR", amount != null ? amount : BigDecimal.ZERO, "127.0.0.1");
                if (ex instanceof RuntimeException) {
                        throw (RuntimeException) ex;
                }
                throw new RuntimeException(ex);
        }
}