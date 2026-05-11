# 🛡️ WarQuest - Registro de Cambios (v2.0)

Este documento detalla las mejoras implementadas para transformar WarQuest en una plataforma de validación de retos multimedia.

## 🚀 Nuevas Funcionalidades

### 1. Sistema Multimedia y Validación
- **Captura de Evidencias**: Integración con `expo-image-picker` para subir fotos y vídeos (máx. 30s) como prueba de retos.
- **Reproductor Integrado**: Uso de `expo-av` para visualizar vídeos directamente en el chat.
- **Votación en Tiempo Real**: Sistema de SÍ/NO para que los miembros de la facción validen las pruebas de sus compañeros.
- **Visor Premium**: Modal de pantalla completa para inspeccionar evidencias.

### 2. Gestión de Facciones (Grupos)
- **Fundación de Grupos**: Los usuarios pueden crear su propia facción con un código de invitación único.
- **Sistema de Unión**: Unirse a grupos existentes mediante códigos secretos de 5 caracteres.
- **Acceso Restringido**: Bloqueo dinámico de Retos y Chat para usuarios sin grupo (Lock System).

### 3. Dinámica de Juego
- **Retos Aleatorios**: Sistema que selecciona 4 misiones diarias al azar (una por nivel: Fácil, Medio, Difícil, Extremo).
- **Ranking Dinámico**: Tabla de clasificación por puntos dentro de cada grupo.
- **Persistencia de Puntos**: Suma automática de puntos al completar retos validados.

### 4. Seguridad y Autenticación
- **Reclutamiento (Registro)**: Nuevo flujo de creación de cuentas desde la App.
- **Backend Robusto**: Endpoints protegidos y gestión de archivos mediante `multer`.
- **Base de Datos**: Esquema optimizado para votos, mensajes multimedia y gestión de administradores.

---
**Desarrollado por:** Antigravity AI
**Estado:** Operativo / Listo para despliegue.
