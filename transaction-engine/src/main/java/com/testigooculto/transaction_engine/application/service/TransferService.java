package com.testigooculto.transaction_engine.application.service;

import java.math.BigDecimal;
import java.util.UUID;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

/**
 * @deprecated Consolidado en TransactionService.transfer().
 * Esta clase existió como duplicado que violaba Clean Architecture al inyectar
 * adaptadores JPA directamente desde la capa de aplicación.
 * Mantener como delegador hasta remover referencias externas.
 */
@Service
@RequiredArgsConstructor
@Deprecated(since = "2.0", forRemoval = true)
public class TransferService {

    private final TransactionService transactionService;

    public void transfer(UUID fromId, UUID toId, BigDecimal amount) {
        transactionService.transfer(fromId, toId, amount);
    }
}