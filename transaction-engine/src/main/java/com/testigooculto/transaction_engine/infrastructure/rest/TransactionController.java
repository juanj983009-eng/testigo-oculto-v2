package com.testigooculto.transaction_engine.infrastructure.rest;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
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
    public ResponseEntity<String> transfer(
            @Valid @RequestBody TransferRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        transactionService.transfer(
                userDetails.getUsername(),
                request.toAccountId(),
                request.amount());
        return ResponseEntity.ok("La transferencia ha fluido con éxito a través de las sombras.");
    }

    @Operation(summary = "Consultar historial paginado", description = "Obtiene el historial de transacciones del usuario autenticado con paginación.")
    @GetMapping("/history")
    public ResponseEntity<Page<TransactionResponseDTO>> getHistory(
            Authentication auth,
            @PageableDefault(page = 0, size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        
        return ResponseEntity.ok(transactionService.getHistory(auth.getName(), pageable));
    }
}