package com.testigooculto.transaction_engine.application.dto;
/**
 * DTO para enviar el token JWT al cliente tras un login exitoso.
 * Usamos un 'record' por ser inmutable y conciso (Clean Code).
 */
public record AuthResponse(String token) {
}