package com.testigooculto.transaction_engine.infrastructure.persistence;

import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Repository;

import com.testigooculto.transaction_engine.domain.repository.AccountRepository;

/**
 * Adaptador JPA que implementa el puerto de dominio AccountRepository.
 * Spring Data genera automáticamente la implementación en tiempo de ejecución.
 * Al extender AccountRepository, eliminamos la duplicación de beans y
 * respetamos el principio de inversión de dependencias (Clean Architecture).
 */
@Repository
@Primary
public interface JpaAccountRepository extends AccountRepository {
    // Hereda findByOwnerName, findById, save, count y todos los métodos JPA
    // a través de AccountRepository → JpaRepository<Account, UUID>
}