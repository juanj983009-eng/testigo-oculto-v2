# Testigo Oculto: Motor de Esencia V2.0 

> *"En las profundidades del búnker financiero, el flujo de la esencia no se detiene. Este motor orquesta cada transferencia con una precisión absoluta, asegurando que cada movimiento permanezca inmutable en las sombras."*

**Testigo Oculto** es un Motor de Transacciones financieras y una aplicación de tipo Dashboard (Consola de Operaciones) diseñado bajo estrictos estándares empresariales y una estética _Dark Fantasy_ para proveer una experiencia envolvente y cinemática. 

Este proyecto fue construido priorizando los principios **SOLID**, la arquitectura limpia y la atomicidad de las transacciones.

---

## Stack Tecnológico

- **Backend (Motor Core)**: Java 21, Spring Boot 3, Spring Security (JWT), Spring Data JPA, Hibernate.
- **Frontend (Consola de Operaciones)**: React 18, Vite, TailwindCSS (Vanilla UI Elements), Lucide Icons.
- **Base de Datos**: PostgreSQL 15.
- **Orquestación y Despliegue**: Docker y Docker Compose.
- **Testing**: JUnit 5, Mockito.

---

## Despliegue Rápido

Para invocar el búnker desde las sombras y tener el sistema completo corriendo en tu entorno local, asegúrate de tener instalado **Docker** y **Docker Compose**.

1. **Clona el repositorio** y posiciónate en el directorio de backend:
   ```bash
   cd transaction-engine
   ```

2. **Levanta el contenedor** del motor y la base de datos con un solo comando:
   ```bash
   docker-compose up -d --build
   ```
   > [!NOTE]
   > Este comando orquestará la red, inicializará PostgreSQL con el esquema predeterminado e inyectará las variables de entorno necesarias (`POSTGRES_USER`, `POSTGRES_DB`, etc.).

3. **Inicia el Frontend (Dashboard)**:
   ```bash
   cd ../testigo-oculto-front
   npm install
   npm run dev
   ```

El Frontend estará disponible en `http://localhost:5173` y el motor backend en `http://localhost:8081`.

---

## Endpoints Principales

Toda la documentación técnica e interactiva de la API (Swagger) ha sido expuesta de forma pública y accesible. Puedes probar cada contrato ingresando a:
**[Swagger UI - Testigo Oculto](http://localhost:8081/swagger-ui.html)**

### Resumen de Operaciones
- `POST /api/auth/login`: Autenticación y recuperación de token JWT.
- `GET /api/accounts/me`: Retorna los datos de la cuenta asociada al usuario autenticado.
- `POST /api/transactions/transfer`: Inicia una transferencia atómica de "esencia" (saldo) entre dos UUIDs válidos. Validada contra saldos negativos y cuentas inexistentes.
- `GET /api/transactions/history`: Recupera de forma eficiente todo el historial de la cuenta autenticada, detallando contraparte, montos y tipos de movimiento (`INGRESO`/`EGRESO`).

---

## Control de Calidad y Pruebas Unitarias

La lógica crítica del negocio (transferencias) ha sido blindada utilizando pruebas unitarias bajo el patrón **AAA** (_Arrange, Act, Assert_). Se aislaron las dependencias usando **Mockito** para probar:
1. **Camino Feliz**: Transferencias exitosas y verificación de actualizaciones de saldos bidireccionales.
2. **Saldo Insuficiente**: Falla temprana con `InsufficientBalanceException`.
3. **Cuenta Inexistente**: Prevención de transferencias a/desde el vacío con `AccountNotFoundException`.

Para ejecutar las pruebas del motor:
```bash
./mvnw clean test
```

> *"Las sombras protegen la información, pero el código limpio asegura que la esencia siempre fluya hacia el destino correcto."*
