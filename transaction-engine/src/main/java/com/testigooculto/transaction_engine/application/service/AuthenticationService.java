package com.testigooculto.transaction_engine.application.service;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Service;

import com.testigooculto.transaction_engine.application.dto.auth.AuthenticationRequest;
import com.testigooculto.transaction_engine.application.dto.auth.AuthenticationResponse;
import com.testigooculto.transaction_engine.infrastructure.config.JwtService;
import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final AccountRepository repository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        // 1. El AuthenticationManager verifica si el usuario y clave son correctos
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getOwnerName(),
                        request.getPassword()));

        // 2. Si llegamos aquí, los datos son válidos. Buscamos al usuario para generar
        // el token.
        var account = repository.findByOwnerName(request.getOwnerName())
                .orElseThrow();

        // Convertimos nuestra Account en un UserDetails de Spring cargando el rol de la base de datos
        String role = account.getRole() != null ? account.getRole() : "USER";
        var userDetails = User.builder()
                .username(account.getOwnerName())
                .password(account.getPassword())
                .roles(role)
                .build();

        var jwtToken = jwtService.generateToken(userDetails);

        return AuthenticationResponse.builder()
                .token(jwtToken)
                .build();
    }
}