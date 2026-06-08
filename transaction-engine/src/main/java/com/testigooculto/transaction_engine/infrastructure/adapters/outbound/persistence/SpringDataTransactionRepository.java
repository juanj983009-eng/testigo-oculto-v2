package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SpringDataTransactionRepository extends JpaRepository<TransactionEntity, UUID> {
    
    @Query(value = "SELECT t FROM TransactionEntity t JOIN FETCH t.account LEFT JOIN FETCH t.toAccount WHERE t.account.id = :accountId OR t.toAccountId = :toAccountId",
           countQuery = "SELECT count(t) FROM TransactionEntity t WHERE t.account.id = :accountId OR t.toAccountId = :toAccountId")
    Page<TransactionEntity> findAllByAccountIdOrToAccountIdOrderByCreatedAtDesc(
        @Param("accountId") UUID accountId, 
        @Param("toAccountId") UUID toAccountId,
        Pageable pageable
    );

    boolean existsByAccountIdAndToAccountId(UUID accountId, UUID toAccountId);
}
