package com.testigooculto.transaction_engine.infrastructure.persistence;

import org.springframework.stereotype.Repository;

import com.testigooculto.transaction_engine.domain.repository.TransactionRepository;

/**
 * Adaptador JPA que implementa el puerto de dominio TransactionRepository.
 * Al extender TransactionRepository, reutilizamos el método
 * findAllByAccount_IdOrToAccountIdOrderByCreatedAtDesc sin duplicarlo.
 */
@Repository
public interface JpaTransactionRepository extends TransactionRepository {
    // Hereda todos los métodos de dominio + JpaRepository<Transaction, UUID>
}