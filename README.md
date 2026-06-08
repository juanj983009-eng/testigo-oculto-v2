# Testigo Oculto - Consola Forense Enterprise

Este documento detalla la arquitectura, el diseño del sistema, las políticas de seguridad y la guía de despliegue para la plataforma Testigo Oculto. El sistema se ha diseñado bajo estándares de alta disponibilidad, consistencia visual analógica y separación estricta de responsabilidades en cada una de sus capas.

---

## 1. Descripcion Tactica del Sistema

Testigo Oculto es una consola de inteligencia y plataforma de streaming forense orientada a la gestión y análisis de archivos clasificados de audio (evidencias de onda corta, bitácoras y registros de onda corta). La interfaz del sistema emula la estética analógica de una terminal militar o de búnker CRT de mediados de los años ochenta, combinando una experiencia de usuario altamente inmersiva con una arquitectura de software desacoplada, auditable y segura.

El flujo principal de datos conecta la reproducción interactiva de episodios multimedia clasificados con un motor de transacciones financieras y validaciones criptográficas que exigen al usuario el consumo de un recurso interno denominado Esencia para acceder a los niveles más profundos de las bitácoras forenses.

---

## 2. Pila Tecnologica

El stack de software ha sido seleccionado bajo criterios de robustez, compatibilidad de empaquetamiento y eficiencia en tiempo de ejecución:

### 2.1 Backend (Motor de Transacciones)
* **Lenguaje:** Java 17 (JDK LTS).
* **Framework:** Spring Boot 3.4.0 (Spring Security, Spring Data JPA, Spring AOP, Spring Web).
* **Base de Datos:** PostgreSQL para persistencia de datos relacionales.
* **Pruebas:** JUnit 5, Mockito.

### 2.2 Frontend (Interfaz de Operaciones)
* **Librería Core:** React (Vite como empaquetador y servidor de desarrollo).
* **Diseño y Estilos:** Tailwind CSS v4 con arquitectura de diseño unificada a través de variables de tema.
* **Control de Audio:** WaveSurfer.js para renderizado de espectrogramas analógicos interactivos.

### 2.3 Infraestructura y Despliegue
* **Contenerización:** Docker.
* **Orquestación local:** Docker Compose.

---

## 3. Arquitectura y Patrones de Diseno

La arquitectura del sistema sigue directrices modernas de desarrollo limpio (Clean Code) y modularidad:

```
+-------------------------------------------------------------+
|                     PRESENTATION LAYER                      |
|           (React Single Page Application / Vite)            |
+------------------------------+------------------------------+
                               | REST API
                               v
+-------------------------------------------------------------+
|                        INFRASTRUCTURE                       |
|           (Spring REST Controllers, JPA Repositories)       |
+------------------------------+------------------------------+
                               | Ports Implementation
                               v
+-------------------------------------------------------------+
|                          CORE DOMAIN                        |
|       (Hexagonal Ports, Domain Logic, Entities, Services)    |
+-------------------------------------------------------------+
```

### 3.1 Arquitectura Hexagonal (Ports & Adapters)
El backend está estructurado en torno al desacoplamiento del dominio core de los componentes de entrada y salida:
* **Dominio Puro:** Contiene las entidades esenciales (e.g., `Account`, `Transaction`, `PodcastEpisodeUnlock`) y las reglas de negocio libres de cualquier acoplamiento con frameworks o librerías de persistencia.
* **Puertos (Ports):** Interfaces que definen los contratos para la interacción con el exterior (entrada de comandos y persistencia de datos).
* **Adaptadores (Adapters):** Clases de infraestructura que implementan dichos contratos, tales como controladores REST (adaptadores de entrada) y repositorios JPA/PostgreSQL (adaptadores de salida).

### 3.2 Principio de Responsabilidad Unica (SRP) en la UI
La interfaz de usuario del frontend se ha refactorizado para evitar la mezcla de lógica de fetching de red, control de estado de UI y renderizado visual:
* **Custom Hook (`useDashboard.js`):** Actúa como el único orquestador de estado lógico y canal de comunicación con el backend (fetches de transacciones, decodificación de JWT, administración de usuarios y reproductor).
* **Componentes Atómicos:** El archivo Dashboard principal y las vistas secundarias (`Sidebar.jsx`, `EpisodesSection.jsx`, `TimelineColumn.jsx`, `TransferModal.jsx`) son componentes de presentación puros que consumen los datos inyectados por el hook.

### 3.3 Desacoplamiento de Dominio (DDD)
Para mitigar el acoplamiento financiero con la lógica multimedia, se eliminó la dependencia sobre campos ficticios en tablas compartidas. Se creó la entidad de primer nivel `PodcastEpisodeUnlock` para rastrear las evidencias desbloqueadas de forma independiente. Esto permite que el motor transaccional valide el historial de egresos contra la titularidad de los episodios sin alterar las tablas base de archivos de audio.

---

## 4. Seguridad y Optimizacion (Hardening & Lean)

### 4.1 Mecanismos de Seguridad (Hardening)
* **Autenticación JWT Dinámica:** La clave secreta de cifrado HMAC-SHA256 y la expiración se leen dinámicamente del entorno (`JWT_SECRET`) a través de `application.properties`, asegurando un secreto único en entornos de producción.
* **RBAC Estricto (Control de Acceso Basado en Roles):** Validaciones a través de `@EnableMethodSecurity` en los endpoints del controlador REST. El acceso a paneles de administración se verifica a nivel de JWT descifrado analizando exclusivamente atributos de roles y autoridades configuradas.
* **Validación de Archivos por Firma Binaria (Magic Numbers):** El proceso de carga de podcasts verifica el archivo binario inspeccionando los primeros bytes de cabecera (`ID3` para archivos MP3) para neutralizar ataques de enmascaramiento de extensiones.

### 4.2 Optimizaciones de Rendimiento (Lean)
* **Indexación de Base de Datos:** Se inyectó un índice sobre la columna `owner_name` en la tabla de cuentas (`accounts`) para agilizar las operaciones recurrentes de validación de balances y sesión transaccional.
* **Filtros Dinámicos e Intersección en Memoria:** El procesamiento de filtrado por categorías ("TODOS", "ASESINOS EN SERIE", "DESAPARECIDOS", "SECTAS") y las barras de búsqueda se ejecutan mediante operaciones computadas con `useMemo` en el frontend, reduciendo las llamadas y re-renderizados innecesarios.

---

## 5. Guia de Despliegue

Siga las siguientes instrucciones para compilar y ejecutar el sistema en un entorno de desarrollo o producción contenerizado:

### 5.1 Requisitos Previos
* Docker Engine y Docker Compose instalados.
* Java Development Kit (JDK) 17 o superior instalado.
* Node.js v18 o superior y administrador de paquetes npm.

### 5.2 Variables de Entorno Requeridas
Configure las siguientes variables en su archivo de configuración `.env` o en el shell antes de arrancar los servicios:
```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=vortex_db
export DB_USER=user_testigo
export DB_PASSWORD=password_oculto
export JWT_SECRET=su_clave_secreta_de_produccion_de_al_menos_256_bits
```

### 5.3 Compilación de Artefactos

1. **Compilar el Backend (Java/Spring Boot):**
   Diríjase al subdirectorio del backend y ejecute el empaquetado Maven:
   ```bash
   mvn clean package -DskipTests
   ```

2. **Compilar el Frontend (React/Vite):**
   Diríjase al subdirectorio del frontend, instale dependencias y compile el bundle de producción:
   ```bash
   npm install
   npm run build
   ```

### 5.4 Ejecución con Docker Compose
Para levantar el ecosistema completo (Servidor REST Spring Boot, Base de Datos PostgreSQL, y Servidor Nginx del Frontend) ejecute el siguiente comando en la raíz:
```bash
docker-compose up --build
```
El sistema estará accesible a través del puerto asignado en la configuración de Nginx y el controlador del backend en sus respectivos puertos mapeados de red.
