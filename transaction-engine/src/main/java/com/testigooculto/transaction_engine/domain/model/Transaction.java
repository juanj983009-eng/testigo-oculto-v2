package com.testigooculto.transaction_engine.domain.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class Transaction {
    private final UUID id;
    private final Account account;
    private final UUID toAccountId;
    private final Account toAccount;
    private final BigDecimal amount;
    private final LocalDateTime createdAt;
}