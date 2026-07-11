package com.testigooculto.transaction_engine.application.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionResponseDTO {
    private UUID id;
    private UUID toAccountId;
    private BigDecimal amount;
    private LocalDateTime createdAt;
    private String counterpartName;
    private String type; // "INGRESO" o "EGRESO"
}
