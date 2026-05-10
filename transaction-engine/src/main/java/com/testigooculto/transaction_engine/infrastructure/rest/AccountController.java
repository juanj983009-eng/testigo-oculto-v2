package com.testigooculto.transaction_engine.infrastructure.rest;
import com.testigooculto.transaction_engine.application.dto.AccountResponseDTO;
import com.testigooculto.transaction_engine.application.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping("/me")
    public ResponseEntity<AccountResponseDTO> getMyAccount(Authentication authentication) {
        // 'authentication.getName()' extrae el nombre del dueño del Token JWT
        String ownerName = authentication.getName();

        // Buscamos la cuenta en la base de datos
        AccountResponseDTO response = accountService.findByOwnerName(ownerName);

        return ResponseEntity.ok(response);
    }
}