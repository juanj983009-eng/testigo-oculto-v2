package com.testigooculto.transaction_engine.domain.ports.outbound;

import java.math.BigDecimal;
import java.util.UUID;

public interface AuditLogRepository {
    void log(UUID transactionId, String username, String actionType, BigDecimal amount, String ipAddress);
}
