package com.testigooculto.transaction_engine.application.dto;
import java.math.BigDecimal;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AccountResponseDTO {
    private UUID id;
    private String ownerName;
    private BigDecimal balance;
}