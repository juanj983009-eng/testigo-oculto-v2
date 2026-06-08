package com.testigooculto.transaction_engine.application.service;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.testigooculto.transaction_engine.domain.exception.AccountNotFoundException;
import com.testigooculto.transaction_engine.domain.exception.BusinessException;
import com.testigooculto.transaction_engine.domain.exception.InsufficientBalanceException;
import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.model.Transaction;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.TransactionRepository;
import com.testigooculto.transaction_engine.domain.ports.outbound.AuditLogRepository;

/**
 * Suite de pruebas unitarias para TransactionService.
 *
 * Cubre todos los caminos críticos usando Mockito para aislar
 * el servicio de sus dependencias de infraestructura (DB).
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("TransactionService — Suite de pruebas de blindaje")
class TransactionServiceTest {

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private TransactionService transactionService;

    private UUID fromId;
    private UUID toId;
    private Account fromAccount;
    private Account toAccount;

    @BeforeEach
    void setUp() {
        fromId = UUID.randomUUID();
        toId   = UUID.randomUUID();

        fromAccount = Account.builder()
                .id(fromId)
                .balance(new BigDecimal("1000.00"))
                .ownerName("Juan")
                .build();

        toAccount = Account.builder()
                .id(toId)
                .balance(new BigDecimal("500.00"))
                .ownerName("Pedro")
                .build();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CAMINO FELIZ
    // ─────────────────────────────────────────────────────────────────────────

    @Test
    @DisplayName("✅ Debe transferir correctamente cuando todos los datos son válidos")
    void shouldTransferMoneySuccessfully() {
        // Arrange
        Transaction mockTx = Transaction.builder().id(UUID.randomUUID()).build();
        when(accountRepository.findByOwnerNameForUpdate("Juan")).thenReturn(Optional.of(fromAccount));
        when(accountRepository.findByIdForUpdate(toId)).thenReturn(Optional.of(toAccount));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(mockTx);

        // Act
        transactionService.transfer("Juan", toId, new BigDecimal("200.00"));

        // Assert — balances actualizados correctamente
        assertEquals(new BigDecimal("800.00"), fromAccount.getBalance(),
                "El balance del emisor debe haberse reducido en 200");
        assertEquals(new BigDecimal("700.00"), toAccount.getBalance(),
                "El balance del receptor debe haberse incrementado en 200");

        // Verify — las dos cuentas se persisten y se crea un registro de transacción
        verify(accountRepository, times(2)).save(any(Account.class));
        verify(transactionRepository, times(1)).save(any(Transaction.class));
        verify(auditLogRepository, times(2)).log(any(), any(), any(), any(), any());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // FALLOS DE VALIDACIÓN DE NEGOCIO
    // ─────────────────────────────────────────────────────────────────────────

    @Test
    @DisplayName("❌ Debe lanzar InsufficientBalanceException por saldo insuficiente")
    void shouldThrowInsufficientBalanceExceptionWhenInsufficientBalance() {
        // Arrange — fromAccount tiene solo 1000, intentamos transferir 1500
        when(accountRepository.findByOwnerNameForUpdate("Juan")).thenReturn(Optional.of(fromAccount));
        when(accountRepository.findByIdForUpdate(toId)).thenReturn(Optional.of(toAccount));

        // Act & Assert
        InsufficientBalanceException exception = assertThrows(InsufficientBalanceException.class, () ->
                transactionService.transfer("Juan", toId, new BigDecimal("1500.00")));

        assertTrue(exception.getMessage().contains("Saldo insuficiente"),
                "El mensaje debe indicar saldo insuficiente");

        // Verify — ninguna persistencia debe haberse ejecutado
        verify(accountRepository, never()).save(any(Account.class));
        verify(transactionRepository, never()).save(any(Transaction.class));
        verify(auditLogRepository, never()).log(any(), any(), any(), any(), any());
    }

    @Test
    @DisplayName("❌ Debe lanzar AccountNotFoundException cuando la cuenta emisora no existe")
    void shouldThrowAccountNotFoundExceptionWhenSenderAccountDoesNotExist() {
        // Arrange — el repositorio devuelve vacío para el emisor
        when(accountRepository.findByOwnerNameForUpdate("phantom")).thenReturn(Optional.empty());

        // Act & Assert
        AccountNotFoundException exception = assertThrows(AccountNotFoundException.class, () ->
                transactionService.transfer("phantom", toId, new BigDecimal("100.00")));

        assertTrue(exception.getMessage().contains("origen"),
                "El mensaje debe mencionar la cuenta de origen");

        // Verify — no se debe persistir nada
        verify(accountRepository, never()).save(any(Account.class));
        verify(transactionRepository, never()).save(any(Transaction.class));
        verify(auditLogRepository, never()).log(any(), any(), any(), any(), any());
    }

    @Test
    @DisplayName("❌ Debe lanzar AccountNotFoundException cuando la cuenta receptora no existe")
    void shouldThrowAccountNotFoundExceptionWhenReceiverAccountDoesNotExist() {
        // Arrange — emisor existe, receptor no
        UUID ghostId = UUID.randomUUID();
        when(accountRepository.findByOwnerNameForUpdate("Juan")).thenReturn(Optional.of(fromAccount));
        when(accountRepository.findByIdForUpdate(ghostId)).thenReturn(Optional.empty());

        // Act & Assert
        AccountNotFoundException exception = assertThrows(AccountNotFoundException.class, () ->
                transactionService.transfer("Juan", ghostId, new BigDecimal("100.00")));

        assertTrue(exception.getMessage().contains("destino"),
                "El mensaje debe mencionar la cuenta de destino");

        // Verify — no se debe persistir nada
        verify(accountRepository, never()).save(any(Account.class));
        verify(transactionRepository, never()).save(any(Transaction.class));
        verify(auditLogRepository, never()).log(any(), any(), any(), any(), any());
    }

    @Test
    @DisplayName("❌ Debe lanzar BusinessException cuando el monto es negativo o cero")
    void shouldThrowBusinessExceptionWhenAmountIsNotPositive() {
        // Act & Assert — monto negativo
        BusinessException exNegative = assertThrows(BusinessException.class, () ->
                transactionService.transfer("Juan", toId, new BigDecimal("-50.00")));

        assertTrue(exNegative.getMessage().contains("mayor a cero"),
                "El mensaje debe indicar que el monto debe ser mayor a cero");

        // Act & Assert — monto cero
        BusinessException exZero = assertThrows(BusinessException.class, () ->
                transactionService.transfer("Juan", toId, BigDecimal.ZERO));

        assertTrue(exZero.getMessage().contains("mayor a cero"),
                "El mensaje debe indicar que el monto debe ser mayor a cero");

        // Verify — nunca se consulta el repositorio para montos inválidos
        verify(accountRepository, never()).findByOwnerNameForUpdate(any(String.class));
        verify(accountRepository, never()).save(any(Account.class));
        verify(transactionRepository, never()).save(any(Transaction.class));
        verify(auditLogRepository, never()).log(any(), any(), any(), any(), any());
    }

    @Test
    @DisplayName("❌ Debe lanzar BusinessException cuando emisor y receptor son la misma cuenta")
    void shouldThrowBusinessExceptionWhenSenderEqualsReceiver() {
        // Arrange
        when(accountRepository.findByOwnerNameForUpdate("Juan")).thenReturn(Optional.of(fromAccount));
        when(accountRepository.findByIdForUpdate(fromId)).thenReturn(Optional.of(fromAccount));

        // Act & Assert — mismo UUID para ambos
        BusinessException exception = assertThrows(BusinessException.class, () ->
                transactionService.transfer("Juan", fromId, new BigDecimal("100.00")));

        assertTrue(exception.getMessage().contains("misma cuenta"),
                "El mensaje debe indicar que no se puede transferir a la misma cuenta");

        // Verify — no se persiste nada
        verify(accountRepository, never()).save(any(Account.class));
        verify(transactionRepository, never()).save(any(Transaction.class));
        verify(auditLogRepository, never()).log(any(), any(), any(), any(), any());
    }
}