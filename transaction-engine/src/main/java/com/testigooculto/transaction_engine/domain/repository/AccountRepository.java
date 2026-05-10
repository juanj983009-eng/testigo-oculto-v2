package com.testigooculto.transaction_engine.domain.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.testigooculto.transaction_engine.domain.model.Account;

/**
 * Puerto de dominio para la entidad Account.
 * Es la única interfaz que los servicios de aplicación deben consumir.
 * El adaptador JPA en infrastructure la implementa automáticamente vía Spring Data.
 */
@Repository
public interface AccountRepository extends JpaRepository<Account, UUID> {

    Optional<Account> findByOwnerName(String ownerName);
}