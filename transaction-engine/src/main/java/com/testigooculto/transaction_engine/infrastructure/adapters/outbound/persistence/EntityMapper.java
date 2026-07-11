package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import org.springframework.stereotype.Component;
import com.testigooculto.transaction_engine.domain.model.Account;
import com.testigooculto.transaction_engine.domain.model.Transaction;
import com.testigooculto.transaction_engine.domain.model.PodcastEpisode;

@Component
public class EntityMapper {

    public Account toDomain(AccountEntity entity) {
        if (entity == null) return null;
        return Account.builder()
                .id(entity.getId())
                .ownerName(entity.getOwnerName())
                .password(entity.getPassword())
                .balance(entity.getBalance())
                .version(entity.getVersion())
                .role(entity.getRole())
                .status(entity.getStatus())
                .build();
    }

    public AccountEntity toEntity(Account domain) {
        if (domain == null) return null;
        return AccountEntity.builder()
                .id(domain.getId())
                .ownerName(domain.getOwnerName())
                .password(domain.getPassword())
                .balance(domain.getBalance())
                .version(domain.getVersion())
                .role(domain.getRole())
                .status(domain.getStatus())
                .build();
    }

    public Transaction toDomain(TransactionEntity entity) {
        if (entity == null) return null;
        Account toAccountDomain = null;
        try {
            toAccountDomain = toDomain(entity.getToAccount());
        } catch (Exception e) {
            // Se ignora si toAccount no existe (por ejemplo, al apuntar al UUID de un episodio)
        }
        return Transaction.builder()
                .id(entity.getId())
                .account(toDomain(entity.getAccount()))
                .toAccountId(entity.getToAccountId())
                .toAccount(toAccountDomain)
                .amount(entity.getAmount())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    public TransactionEntity toEntity(Transaction domain) {
        if (domain == null) return null;
        AccountEntity toAccountEntity = null;
        try {
            toAccountEntity = toEntity(domain.getToAccount());
        } catch (Exception e) {
            // Se ignora
        }
        return TransactionEntity.builder()
                .id(domain.getId())
                .account(toEntity(domain.getAccount()))
                .toAccountId(domain.getToAccountId())
                .toAccount(toAccountEntity)
                .amount(domain.getAmount())
                .createdAt(domain.getCreatedAt())
                .build();
    }

    public PodcastEpisode toDomain(PodcastEpisodeEntity entity) {
        if (entity == null) return null;
        return PodcastEpisode.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .description(entity.getDescription())
                .audioPath(entity.getAudioPath())
                .cost(entity.getCost())
                .isPremium(entity.isPremium())
                .unlocked(!entity.isPremium())
                .build();
    }

    public PodcastEpisodeEntity toEntity(PodcastEpisode domain) {
        if (domain == null) return null;
        return PodcastEpisodeEntity.builder()
                .id(domain.getId())
                .title(domain.getTitle())
                .description(domain.getDescription())
                .audioPath(domain.getAudioPath())
                .cost(domain.getCost())
                .isPremium(domain.isPremium())
                .build();
    }
}
