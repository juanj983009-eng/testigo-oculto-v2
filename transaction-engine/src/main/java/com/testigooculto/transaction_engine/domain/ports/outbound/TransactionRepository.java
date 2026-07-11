package com.testigooculto.transaction_engine.domain.ports.outbound;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.testigooculto.transaction_engine.domain.model.Transaction;

public interface TransactionRepository {
    Transaction save(Transaction transaction);
    Page<Transaction> findAllByAccountIdOrToAccountIdOrderByCreatedAtDesc(UUID accountId, UUID toAccountId, Pageable pageable);
    boolean existsByAccountIdAndToAccountId(UUID accountId, UUID toAccountId);
    long count();
}
