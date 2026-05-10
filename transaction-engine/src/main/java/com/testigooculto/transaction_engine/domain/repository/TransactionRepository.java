package com.testigooculto.transaction_engine.domain.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository; // <--- Importante
import org.springframework.stereotype.Repository;

import com.testigooculto.transaction_engine.domain.model.Transaction;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, UUID> {

    // El nombre debe coincidir con la llamada del Service
    @org.springframework.data.jpa.repository.Query("SELECT t FROM Transaction t JOIN FETCH t.account JOIN FETCH t.toAccount WHERE t.account.id = :accountId OR t.toAccountId = :toAccountId ORDER BY t.createdAt DESC")
    List<Transaction> findAllByAccount_IdOrToAccountIdOrderByCreatedAtDesc(@org.springframework.data.repository.query.Param("accountId") UUID accountId, @org.springframework.data.repository.query.Param("toAccountId") UUID toAccountId);
}