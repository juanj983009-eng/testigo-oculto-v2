package com.testigooculto.transaction_engine.domain.model;

import java.math.BigDecimal;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class Account {
    private final UUID id;
    private final String ownerName;
    private final String password;
    private BigDecimal balance;
    private final Long version;
    @Builder.Default
    private final String role = "USER";
    @Builder.Default
    private final String status = "ACTIVO";

    public void withdraw(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El monto debe ser mayor a cero");
        }
        if (this.balance.compareTo(amount) < 0) {
            throw new RuntimeException("Saldo insuficiente en la cuenta");
        }
        this.balance = this.balance.subtract(amount);
    }

    public void deposit(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El monto debe ser mayor a cero");
        }
        this.balance = this.balance.add(amount);
    }
}