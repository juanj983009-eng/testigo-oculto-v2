package com.testigooculto.transaction_engine.application.dto;

import java.time.LocalDateTime;

public record ErrorResponse(
        String mensaje,
        int codigoEstado,
        LocalDateTime timestamp) {
}