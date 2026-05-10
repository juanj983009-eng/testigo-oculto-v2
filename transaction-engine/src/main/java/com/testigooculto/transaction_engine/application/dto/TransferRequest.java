package com.testigooculto.transaction_engine.application.dto;
import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record TransferRequest(
        @NotNull(message = "El origen es obligatorio") UUID fromAccountId,

        @NotNull(message = "El destino es obligatorio") UUID toAccountId,

        @NotNull(message = "El monto es obligatorio") @Positive(message = "El monto debe ser mayor a cero") // <---
                                                                                                                              // Protección
                                                                                                                              // clave
        BigDecimal amount) {
}