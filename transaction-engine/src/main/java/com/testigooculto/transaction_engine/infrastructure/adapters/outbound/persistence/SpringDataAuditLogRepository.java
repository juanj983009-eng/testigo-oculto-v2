package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataAuditLogRepository extends JpaRepository<AuditTransactionLogEntity, UUID> {
}
