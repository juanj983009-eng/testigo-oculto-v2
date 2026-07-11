package com.testigooculto.transaction_engine.domain.ports.outbound;

import java.util.Optional;
import java.util.UUID;
import com.testigooculto.transaction_engine.domain.model.Account;

public interface AccountRepository {
    Optional<Account> findById(UUID id);
    Optional<Account> findByOwnerName(String ownerName);
    Optional<Account> findByIdForUpdate(UUID id);
    Optional<Account> findByOwnerNameForUpdate(String ownerName);
    Account save(Account account);
    long count();
    java.util.List<Account> findAll();
}
