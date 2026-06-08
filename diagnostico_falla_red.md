# Reporte de Diagnóstico de Falla de Red y Conectividad
**Autor:** Senior SRE, Ingeniero de DevOps y Arquitecto de Software

Este documento presenta un análisis forense detallado del comportamiento de red y conectividad de los endpoints del backend (`transaction-engine-app`) en el entorno de Docker Compose.

---

## 1. Análisis del Mapeo de Puertos (docker-compose.yml)
Se verificó el archivo `docker-compose.yml` en la raíz del proyecto para evaluar la coherencia de la exposición de puertos:

- **Servicio Backend (`transaction-engine-app`)**:
  - Directiva en compose: `ports: - "8081:8081"`
  - Puerto de escucha interno en `application.properties`: `server.port=8081`
  - Puerto expuesto en el `Dockerfile`: `EXPOSE 8081`
- **Diagnóstico**: El mapeo de puertos es correcto. El puerto expuesto hacia el host coincide plenamente con el puerto interno en el que el servidor web embebido (Apache Tomcat / Spring Boot) está escuchando. No existe un conflicto de mapeo de puertos.

---

## 2. Inspección de la Configuración del Backend (application.properties)
Se inspeccionó la configuración interna en `transaction-engine/src/main/resources/application.properties` con respecto a la base de datos `vortex_db`:

- **Configuración Original**:
  ```properties
  spring.datasource.url=jdbc:postgresql://localhost:5433/vortex_db
  ```
- **Falla Identificada**:
  - Dentro de la red de Docker, `localhost` apunta a la interfaz local del propio contenedor del backend, no al host ni al contenedor de la base de datos `vortex_db`.
  - El puerto `5433` es el puerto mapeado hacia el host de desarrollo, pero el puerto de escucha interno nativo de PostgreSQL dentro de la red del contenedor es el `5432`.
- **Impacto**: Aunque el entorno docker-compose intenta inyectar `SPRING_DATASOURCE_URL` en la definición del servicio, mantener referencias incorrectas en los archivos de propiedades estáticos es una mala práctica y genera comportamientos impredecibles durante pruebas locales o si la inyección de variables por compose falla.
- **Acción Correctiva**: Se actualizó el archivo de configuración a:
  ```properties
  spring.datasource.url=jdbc:postgresql://vortex_db:5432/vortex_db
  ```

---

## 3. Examen de CORS y CSRF (SecurityConfig.java)
Se analizaron los filtros de seguridad de Spring Security en `SecurityConfig.java` para detectar bloqueos a nivel de socket o peticiones descartadas:

- **CSRF**: Está desactivado (`.csrf(csrf -> csrf.disable())`), lo cual es correcto para una API REST stateless basada en tokens JWT.
- **CORS**:
  - **Configuración Original**: Solo permitía orígenes provenientes de `http://localhost:5173` y `http://localhost:5174`.
  - **Falla Identificada**: Si un usuario accede a la interfaz frontend mediante la dirección IP de loopback `http://127.0.0.1:5173` en su navegador en lugar de `localhost`, el navegador envía la cabecera `Origin: http://127.0.0.1:5173`. Al no estar declarado explícitamente en CORS, el navegador bloquea la respuesta.
- **Acción Correctiva**: Se actualizó el bean `corsConfigurationSource()` agregando las variantes de IP `http://127.0.0.1:5173` y `http://127.0.0.1:5174`.

---

## 4. Causa Raíz Exacta de los Bloqueos / Timeouts y Falta de Output en curl
A través de pruebas sistemáticas y la revisión exhaustiva de los logs del backend, se determinó la causa raíz exacta de la aparente falta de respuesta de los endpoints:

### A. Estructura de Payload Incorrecta en las Peticiones de Prueba
El DTO `AuthenticationRequest` en el backend espera el campo `ownerName` y `password`:
```java
public class AuthenticationRequest {
    private String ownerName;
    private String password;
}
```
Sin embargo, los comandos curl de prueba estaban enviando la clave `"username"` en lugar de `"ownerName"`. Esto causaba que `ownerName` fuera deserializado como `null` en el controlador.

### B. Comportamiento Silencioso de Spring Security
Al recibir `ownerName = null`, el `AuthenticationManager` lanza una excepción de autenticación (`BadCredentialsException`). En lugar de retornar un error legible con un cuerpo JSON de descripción, el filtro `ExceptionTranslationFilter` de Spring Security intercepta el error y responde con un código de estado `HTTP 403 Forbidden` y un cuerpo vacío (`Content-Length: 0`).

### C. El Alias "curl" en PowerShell (Host Windows)
Cuando los ingenieros ejecutaban peticiones con el comando `curl` en la consola PowerShell de Windows, se estaba invocando el alias integrado que apunta a `Invoke-WebRequest`.
- Este cmdlet de PowerShell tiende a quedarse colgado (aparente Connection Timeout) o a no generar ninguna salida por consola cuando se encuentra con respuestas HTTP 403 que tienen un cuerpo vacío, debido a problemas de inicialización del motor de parsing de Internet Explorer en entornos de red específicos.
- Al ejecutar la misma petición utilizando la utilidad nativa **`curl.exe`**, el servidor responde de manera inmediata y sin demoras con un `HTTP/1.1 403 Forbidden`.
- Al realizar la petición POST con el payload estructurado de forma correcta (`{"ownerName": "juan", "password": "123"}`), el servidor responde exitosamente de forma instantánea con un `HTTP/1.1 200 OK` y el token JWT correspondiente.

### Conclusión
No existía un bloqueo de red a nivel de sockets ni un loop infinito de timeout. El backend respondía instantáneamente, pero lo hacía con un error `403 Forbidden` (cuerpo vacío) debido a un campo incorrecto en el JSON (`username` vs `ownerName`), y la consola PowerShell enmascaró dicha respuesta comportándose como si se tratara de un timeout o de una ausencia de salida.

---

## 5. Resumen de Correcciones Aplicadas
1. **`application.properties`**: Se cambió la conexión predeterminada de la base de datos a `jdbc:postgresql://vortex_db:5432/vortex_db` para mantener la coherencia del diseño de red dockerizada.
2. **`SecurityConfig.java`**: Se añadieron los orígenes `http://127.0.0.1:5173` y `http://127.0.0.1:5174` a la política de CORS para evitar el descarte de cabeceras en navegadores que carguen el frontend por IP.
