package com.testigooculto.transaction_engine.infrastructure.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.testigooculto.transaction_engine.domain.ports.outbound.AccountRepository;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class ApplicationConfig {

    private final AccountRepository repository;

    /**
     * Retorna un UserDetails estándar de Spring Security adaptando los datos
     * del modelo de dominio Account para desacoplar el core de la seguridad.
     */
    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            var account = repository.findByOwnerName(username)
                    .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + username));
            String role = account.getRole() != null ? account.getRole() : "USER";
            return org.springframework.security.core.userdetails.User.builder()
                    .username(account.getOwnerName())
                    .password(account.getPassword())
                    .roles(role)
                    .build();
        };
    }

    /**
     * DaoAuthenticationProvider recibe el UserDetailsService y el PasswordEncoder.
     * Usa la firma con userDetailsService como parámetro para evitar
     * dependencias circulares entre beans de Spring.
     */
    @Bean
    public AuthenticationProvider authenticationProvider(UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder);
        return authProvider;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}