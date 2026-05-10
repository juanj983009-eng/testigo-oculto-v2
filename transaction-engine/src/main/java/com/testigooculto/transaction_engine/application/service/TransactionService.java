package com.testigooculto.transaction_engine.application.service;
import java.math.BigDecimal;
import java.util.List; // <--- Nuevo import
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.testigooculto.transaction_engine.application.dto.TransactionResponseDTO;
import com.testigooculto.transaction_engine.domain.exception.AccountNotFoundException;
import com.testigooculto.transaction_engine.domain.exception.BusinessException;
import com.testigooculto.transaction_engine.domain.exception.InsufficientBalanceException;
import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.model.Transaction;
import com.testigooculto.transaction_engine.domain.repository.AccountRepository;
import com.testigooculto.transaction_engine.domain.repository.TransactionRepository;
import java.util.stream.Collectors;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TransactionService {

        private final AccountRepository accountRepository;
        private final TransactionRepository transactionRepository;

        @Transactional(readOnly = true) // <--- Optimizado para consultas
        public List<TransactionResponseDTO> getHistory(String ownerName) {
                // 1. Resolver el usuario autenticado → su cuenta
                Account owner = accountRepository.findByOwnerName(ownerName)
                                .orElseThrow(() -> new AccountNotFoundException(
                                                "No se encontró una cuenta asociada al usuario: " + ownerName));

                // 2. Filtrar solo las transacciones donde el usuario es origen O destino
                List<Transaction> transactions = transactionRepository
                                .findAllByAccount_IdOrToAccountIdOrderByCreatedAtDesc(owner.getId(), owner.getId());

                // 3. Mapear las entidades a DTOs procesando la lógica de negocio (Tipo y Contraparte)
                return transactions.stream().map(t -> {
                        boolean isEgreso = t.getAccount().getId().equals(owner.getId());
                        String type = isEgreso ? "EGRESO" : "INGRESO";
                        
                        // Si es egreso, el dinero fue a la cuenta destino. Si es ingreso, el dinero vino de la cuenta origen.
                        String counterpartName = isEgreso ? t.getToAccount().getOwnerName() : t.getAccount().getOwnerName();

                        return TransactionResponseDTO.builder()
                                        .id(t.getId())
                                        .amount(t.getAmount())
                                        .createdAt(t.getCreatedAt())
                                        .counterpartName(counterpartName)
                                        .type(type)
                                        .build();
                }).collect(Collectors.toList());
        }

        @Transactional
        public void transfer(UUID fromId, UUID toId, BigDecimal amount) {
                // 0. Validaciones de entrada estrictas (fail-fast)
                if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
                        throw new BusinessException(
                                        "El monto de la transferencia debe ser mayor a cero. La esencia no fluye en el vacío.");
                }

                if (fromId.equals(toId)) {
                        throw new BusinessException(
                                        "El emisor y el receptor no pueden ser la misma cuenta. No puedes transferirte a ti mismo.");
                }

                // 1. Validaciones de existencia
                Account sender = accountRepository.findById(fromId)
                                .orElseThrow(() -> new AccountNotFoundException(
                                                "La cuenta de origen no existe en las sombras."));

                Account receiver = accountRepository.findById(toId)
                                .orElseThrow(() -> new AccountNotFoundException(
                                                "La cuenta de destino se ha desvanecido o no existe."));

                // 2. REGLA DE NEGOCIO: Validación de saldo
                if (sender.getBalance().compareTo(amount) < 0) {
                        throw new InsufficientBalanceException(
                                        "Saldo insuficiente. No tienes suficiente esencia para esta transferencia.");
                }

                // 3. Ejecución de la lógica
                sender.withdraw(amount);
                receiver.deposit(amount);

                // 4. Persistencia
                accountRepository.save(sender);
                accountRepository.save(receiver);

                Transaction record = Transaction.builder()
                                .account(sender)
                                .toAccountId(toId)
                                .amount(amount)
                                .build();

                transactionRepository.save(record);
        }
}