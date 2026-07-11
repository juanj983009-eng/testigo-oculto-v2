# Sistema de Auditoría y Transmisión de Audio - Testigo Oculto

## 1. Arquitectura General del Sistema

El sistema está concebido como una plataforma forense para la auditoría, reproducción y gestión de incidentes multimedia. La arquitectura se divide en dos componentes principales desacoplados:

*   **Backend (Motor de Transacciones y Streaming):** Desarrollado sobre Spring Boot utilizando una arquitectura hexagonal (Ports & Adapters) para mantener el dominio aislado de detalles de infraestructura. Implementa Spring Security para la autenticación y autorización basadas en JSON Web Tokens (JWT). La capa de persistencia se apoya en Spring Data JPA (Hibernate) conectado a una base de datos PostgreSQL, la cual almacena tanto la información de cuentas como la auditoría inmutable de accesos y transferencias de esencia.
*   **Frontend (Consola de Operaciones):** Construido con React sobre Vite, lo que permite un renderizado ágil y cargas rápidas de HMR. La comunicación con la API del backend está centralizada a través de una instancia configurada de Axios que maneja de forma automática la cabecera `Authorization` utilizando interceptores. Si se detecta un error de tipo 401 o 403, el interceptor limpia las credenciales almacenadas y redirige al usuario a la pantalla de autenticación para asegurar la sesión.

---

## 2. Lógica de Implementación y Desafíos Resueltos

### Manejo Asíncrono en la Web Audio API con WaveSurfer.js
El uso de WaveSurfer.js para la reproducción dinámica de audio genera operaciones asíncronas de carga y decodificación en el hilo principal del navegador. Al desmontar el reproductor o cambiar de episodio en caliente, la librería cancela las solicitudes pendientes de red, lanzando excepciones de tipo `AbortError` nativas del navegador. 

Para resolver esto y evitar fallos en el renderizado o la aparición de banners de error de red, se implementó lo siguiente:
1.  **Flag de ciclo de vida (`destroyed`):** Se introdujo una variable de estado en el efecto de inicialización para rastrear si el componente fue desmontado.
2.  **Interceptación de excepciones:** El controlador de errores (`ws.on('error')`) analiza el mensaje de error de WaveSurfer. Si este contiene la subcadena `"abort"` o `"AbortError"`, la excepción se silencia mediante una advertencia en la consola (`console.warn`) en lugar de mutar el estado de error de la interfaz.
3.  **Guardas de estado:** Todas las actualizaciones del estado local de React (`isPlaying`, `duration`, `currentTime`) dentro de los eventos de la instancia de WaveSurfer se encuentran protegidas por el flag del ciclo de vida para evitar fugas de memoria y advertencias de actualización de componentes desmontados.

### Bypass de Auditoría para Roles Administrativos (Costo Cero)
Las reglas de negocio exigen que los usuarios con rol `ADMIN` accedan libremente a todos los episodios premium sin requerir debitar esencia de su saldo. Sin embargo, para fines de auditoría forense, cada reproducción debe quedar debidamente registrada en el historial.

Para lograr esto sin alterar los flujos estándar de saldo:
1.  **Evaluación de Rol:** En la capa de servicio (`PodcastEpisodeService.java`), el método `isEpisodeUnlocked` intercepta la solicitud del administrador.
2.  **Aislamiento de Cuentas:** Se realiza una consulta estricta a través de `existsByAccountIdAndToAccountId`. Si no existe un registro previo de reproducción para ese administrador y ese episodio, se persiste una nueva transacción en el repositorio.
3.  **Transacciones de Costo Cero:** La transacción se inyecta con un monto explícito de `BigDecimal.ZERO` y se vincula al UUID del episodio en el campo `to_account_id`.
4.  **Tolerancia a Claves Foráneas Incompletas:** Dado que el campo `to_account_id` puede referenciar tanto a cuentas de usuario reales como a episodios de podcast, se configuró la relación `@ManyToOne` en `TransactionEntity` con la anotación `@org.hibernate.annotations.NotFound(action = NotFoundAction.IGNORE)` y se deshabilitó la restricción de clave foránea a nivel de base de datos (`ConstraintMode.NO_CONSTRAINT`) para evitar violaciones de integridad referencial (`DataIntegrityViolationException`) en PostgreSQL.

---

## 3. Stack Tecnológico Detallado

### Backend (transaction-engine)
*   **Lenguaje y Runtime:** Java 17 / OpenJDK.
*   **Framework Principal:** Spring Boot 3.x / Spring Framework 6.x.
*   **Seguridad:** Spring Security con soporte stateless y filtros JWT personalizados.
*   **Persistencia:** Spring Data JPA / Hibernate Core.
*   **Base de Datos:** PostgreSQL 15.
*   **Gestor de Dependencias:** Maven (empaquetado a través de Maven Wrapper `mvnw`).

### Frontend (testigo-oculto-front)
*   **Librería Principal:** React 18.x.
*   **Herramienta de Construcción:** Vite.
*   **Procesamiento de Audio:** WaveSurfer.js.
*   **Iconografía:** Lucide React.
*   **Cliente HTTP:** Axios con interceptores globales de petición/respuesta.
*   **Estilos:** CSS modular nativo para la ambientación e interfaces personalizadas.

---

## 4. Procedimiento de Despliegue (DevOps)

### Requisitos Previos
*   Docker y Docker Compose instalados en la máquina anfitriona.
*   Maven Wrapper (`mvnw.cmd` para Windows o `mvnw` para Unix) disponible en el directorio del backend.

### Paso 1: Generación del Paquete del Backend
Ejecute el siguiente comando dentro del directorio `transaction-engine` para limpiar compilaciones previas y empaquetar el archivo JAR ejecutable saltando las pruebas unitarias:

```bash
cd transaction-engine
.\mvnw.cmd clean package -DskipTests
cd ..
```

### Paso 2: Despliegue de Contenedores
Desde la raíz del repositorio local (donde reside el archivo `docker-compose.yml`), ejecute el siguiente comando para apagar cualquier servicio activo, limpiar volúmenes previos y compilar e iniciar las imágenes en segundo plano:

```bash
docker-compose down -v
docker-compose up --build -d
```

### Paso 3: Inyección de Archivos de Audio
Debido a que el volumen se inicializa vacío, debe copiar los archivos multimedia reales dentro de las rutas esperadas en el contenedor activo para evitar errores `404 Not Found` en el streaming:

```bash
# 1. Descargue el archivo de audio de prueba
curl -o caso_real.mp3 https://www.w3schools.com/html/horse.mp3

# 2. Copie el archivo para simular ambos episodios dentro del contenedor
docker cp caso_real.mp3 transaction-engine-app:/app/podcast-audio/caso101.mp3
docker cp caso_real.mp3 transaction-engine-app:/app/podcast-audio/caso102.mp3
```

### Paso 4: Verificación del Estado de los Servicios
Confirme la correcta inicialización de todos los contenedores y el estado saludable de la base de datos con:

```bash
docker-compose ps
```
