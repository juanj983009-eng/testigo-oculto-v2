package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;
import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AccountPersistenceAdapter implements AccountRepository {

    private final SpringDataAccountRepository springDataAccountRepository;
    private final EntityMapper mapper;

    @Override
    public Optional<Account> findById(UUID id) {
        return springDataAccountRepository.findById(id)
                .map(mapper::toDomain);
    }

    @Override
    public Optional<Account> findByOwnerName(String ownerName) {
        return springDataAccountRepository.findByOwnerName(ownerName)
                .map(mapper::toDomain);
    }

    @Override
    public Optional<Account> findByIdForUpdate(UUID id) {
        return springDataAccountRepository.findByIdForUpdate(id)
                .map(mapper::toDomain);
    }

    @Override
    public Optional<Account> findByOwnerNameForUpdate(String ownerName) {
        return springDataAccountRepository.findByOwnerNameForUpdate(ownerName)
                .map(mapper::toDomain);
    }

    @Override
    public Account save(Account account) {
        AccountEntity entity = mapper.toEntity(account);
        AccountEntity saved = springDataAccountRepository.save(entity);
        return mapper.toDomain(saved);
    }

    @Override
    public long count() {
        return springDataAccountRepository.count();
    }

    @Override
    public java.util.List<Account> findAll() {
        return springDataAccountRepository.findAll().stream()
                .map(mapper::toDomain)
                .collect(java.util.stream.Collectors.toList());
    }
}
