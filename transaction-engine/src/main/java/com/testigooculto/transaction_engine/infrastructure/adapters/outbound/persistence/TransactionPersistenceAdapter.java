package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;
import com.testigooculto.transaction_engine.domain.model.Transaction;
import com.testigooculto.transaction_engine.domain.ports.outbound.TransactionRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TransactionPersistenceAdapter implements TransactionRepository {

    private final SpringDataTransactionRepository springDataTransactionRepository;
    private final EntityMapper mapper;

    @Override
    public Transaction save(Transaction transaction) {
        TransactionEntity entity = mapper.toEntity(transaction);
        TransactionEntity saved = springDataTransactionRepository.save(entity);
        return mapper.toDomain(saved);
    }

    @Override
    public Page<Transaction> findAllByAccountIdOrToAccountIdOrderByCreatedAtDesc(UUID accountId, UUID toAccountId, Pageable pageable) {
        Page<TransactionEntity> entities = springDataTransactionRepository.findAllByAccountIdOrToAccountIdOrderByCreatedAtDesc(accountId, toAccountId, pageable);
        return entities.map(mapper::toDomain);
    }

    @Override
    public boolean existsByAccountIdAndToAccountId(UUID accountId, UUID toAccountId) {
        return springDataTransactionRepository.existsByAccountIdAndToAccountId(accountId, toAccountId);
    }

    @Override
    public long count() {
        return springDataTransactionRepository.count();
    }
}
