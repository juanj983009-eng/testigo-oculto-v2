package com.testigooculto.transaction_engine.infrastructure.rest;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.testigooculto.transaction_engine.application.dto.TransactionResponseDTO;
import com.testigooculto.transaction_engine.application.dto.TransferRequest;
import com.testigooculto.transaction_engine.application.service.TransactionService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@Tag(name = "Transacciones", description = "Operaciones financieras del motor de esencia")
public class TransactionController {

    private final TransactionService transactionService;

    @Operation(summary = "Transferir esencia", description = "Mueve saldo entre dos cuentas. Requiere token JWT.")
    @ApiResponse(responseCode = "200", description = "Transferencia completada con éxito")
    @ApiResponse(responseCode = "400", description = "Saldo insuficiente o datos inválidos")
    @PostMapping("/transfer")
    public ResponseEntity<String> transfer(@Valid @RequestBody TransferRequest request) {
        transactionService.transfer(
                request.fromAccountId(),
                request.toAccountId(),
                request.amount());
        return ResponseEntity.ok("La transferencia ha fluido con éxito a través de las sombras.");
    }

    @Operation(summary = "Consultar historial", description = "Obtiene el historial de transacciones del usuario autenticado.")
    @GetMapping("/history")
    public ResponseEntity<List<TransactionResponseDTO>> getHistory(Authentication auth) {
        // auth.getName() extrae el 'subject' del JWT → ownerName del usuario
        return ResponseEntity.ok(transactionService.getHistory(auth.getName()));
    }
}