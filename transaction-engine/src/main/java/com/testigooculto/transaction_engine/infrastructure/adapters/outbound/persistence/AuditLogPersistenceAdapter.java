package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import com.testigooculto.transaction_engine.domain.ports.outbound.AuditLogRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AuditLogPersistenceAdapter implements AuditLogRepository {

    private final SpringDataAuditLogRepository springDataAuditLogRepository;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(UUID transactionId, String username, String actionType, BigDecimal amount, String ipAddress) {
        AuditTransactionLogEntity entity = AuditTransactionLogEntity.builder()
                .transactionId(transactionId)
                .username(username)
                .actionType(actionType)
                .amount(amount)
                .ipAddress(ipAddress)
                .build();
        springDataAuditLogRepository.save(entity);
    }
}
