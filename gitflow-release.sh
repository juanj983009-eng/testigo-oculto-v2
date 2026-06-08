#!/bin/bash

# --- Script de Automatización de Gitflow para Testigo Oculto v2.0.0-rc1 ---
# Detener la ejecución si ocurre algún error
set -e

echo "=========================================================="
echo "      GITFLOW RELEASE AUTOMATOR: v2.0.0-rc1"
echo "=========================================================="

# 1. Validar Pruebas Locales (Backend)
echo ">>> [1/5] Ejecutando pruebas unitarias del backend..."
cd transaction-engine
./mvnw clean test
cd ..
echo ">>> Pruebas superadas con éxito."

# 2. Configurar ramas locales
echo ">>> [2/5] Configurando ramas locales de Gitflow..."
# Asegurar existencia de develop y main
git checkout develop || git checkout -b develop
git checkout main || git checkout -b main

# Volver a la rama de característica actual (feature/architecture-security)
git checkout feature/architecture-security || git checkout -b feature/architecture-security

# 3. Integración a Develop
echo ">>> [3/5] Integrando característica actual en 'develop'..."
git checkout develop
git merge --no-ff feature/architecture-security -m "merge: Integración de refactorización y seguridad v2.0"
echo ">>> Integrado en 'develop'."

# 4. Preparación de Versión en Main
echo ">>> [4/5] Integrando versión en 'main'..."
git checkout main
git merge --no-ff develop -m "release: Versión de Producción v2.0.0-rc1"
echo ">>> Integrado en 'main'."

# 5. Etiquetado de Versión
echo ">>> [5/5] Creando etiqueta v2.0.0-rc1..."
# Eliminar etiqueta local si existe para evitar conflictos
git tag -d v2.0.0-rc1 2>/dev/null || true
git tag -a v2.0.0-rc1 -m "release: Testigo Oculto V2.0 Release Candidate 1 - Clean Architecture, IDOR fix, Pessimistic Locking, resilience, auditing and pagination."
echo ">>> Versión etiquetada con éxito."

# Volver a develop para desarrollo continuo
git checkout develop

echo "=========================================================="
echo "   PROCESO COMPLETADO EXITOSAMENTE: v2.0.0-rc1"
echo "   Ramas 'develop' y 'main' listas. Etiqueta creada localmente."
echo "   Para subir los cambios ejecute: git push origin main develop --tags"
echo "=========================================================="
