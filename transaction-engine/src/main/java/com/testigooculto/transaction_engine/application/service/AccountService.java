package com.testigooculto.transaction_engine.application.service;

import com.testigooculto.transaction_engine.application.dto.AccountResponseDTO;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;
import com.testigooculto.transaction_engine.domain.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;

    @Transactional(readOnly = true)
    public AccountResponseDTO findByOwnerName(String ownerName) {
        return accountRepository.findByOwnerName(ownerName)
                .map(acc -> new AccountResponseDTO(
                        acc.getId(),
                        acc.getOwnerName(),
                        acc.getBalance()))
                .orElseThrow(() -> new BusinessException(
                        "Las sombras no encuentran la cuenta de: " + ownerName));
    }
}