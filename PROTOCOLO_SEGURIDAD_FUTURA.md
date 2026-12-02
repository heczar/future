# PROTOCOLO MAESTRO DE SEGURIDAD, BLINDAJE DE CANALES Y RESPUESTA ANTE HACKEOS
## Plataforma FUTURA Creative Suite 360° & FUTURA LITE WhatsApp Edition
**Versión:** 2.5 Comercial Hardened  
**Titular y Administrador Maestro:** `heczaroficial@gmail.com` (0412-9486239)  
**Clasificación de Seguridad:** Máxima / Confidencial Corporativa  
**Fecha de Entrada en Vigor:** Septiembre 2026  

---

## 1. OBJETIVO DEL PROTOCOLO

Este documento establece la arquitectura de defensa en profundidad, los controles de aislamiento perimetral y el plan de contingencia de **FUTURA Creative Suite** para garantizar:
1. **Cero Claves Abiertas:** Ninguna clave privada, token de servicio o credencial sensible expuesta en el código de producción, repositorios ni bundles de cliente (JavaScript/HTML/CSS).
2. **Control de Acceso Absoluto del Propietario:** Acceso a módulos administrativos, CRM, finanzas, métricas y auditoría reservado estrictamente para la cuenta maestra autenticada `heczaroficial@gmail.com`.
3. **Blindaje de Canales de Clientes:** Imposibilidad de que usuarios regulares, prospectos o agentes externos escalen privilegios o extraigan información confidencial de otros clientes a través de la web, Firestore o el webhook de WhatsApp.
4. **Respuesta Rápida ante Intentos de Hackeo:** Procedimientos paso a paso para neutralizar incidentes en tiempo real sin interrumpir el servicio legítimo.

---

## 2. ARQUITECTURA DE CANALES Y MODELO DE AMENAZAS

```
                                  [ INTERNET ]
                                        │
             ┌──────────────────────────┴──────────────────────────┐
             ▼                                                     ▼
    [ CANAL WEB CLIENTES ]                               [ CANAL WHATSAPP ]
  (https://futura.com.ve)                              (WhatChimp / Meta API)
             │                                                     │
             │ HTTPS                                               │ Webhook POST
             ▼                                                     ▼
 ┌───────────────────────┐                               ┌───────────────────────┐
 │   FRONTEND SEGURO     │                               │    WEBHOOK SHIELD     │
 │ • Cero API keys       │                               │ • Deduplicación MsgId │
 │ • Google OAuth2       │                               │ • Anti-Spoofing VIP   │
 │ • Roles bloqueados    │                               │ • Rate Limiting       │
 └───────────┬───────────┘                               └───────────┬───────────┘
             │                                                       │
             ├──────────────────────────┐                            │
             │                          ▼                            │
             │              ┌──────────────────────────┐             │
             │              │  ENDPOINTS ADMIN API     │             │
             │              │  /api/admin/*            │◄────────────┘
             │              │  • Token ADMIN_SECRET    │
             │              │  • HTTP 403 si falla     │
             │              └───────────┬──────────────┘
             ▼                          ▼
 ┌───────────────────────┐  ┌──────────────────────────────────────────────────┐
 │   FIRESTORE RULES     │  │           PROPIETARIO / ADMINISTRADOR            │
 │ • No list en /users   │  │             heczaroficial@gmail.com              │
 │ • isOwner estricto    │  │              (Tel: 0412-9486239)                 │
 └───────────────────────┘  └──────────────────────────────────────────────────┘
```

---

## 3. POLÍTICA DE "CERO CLAVES ABIERTAS" (ZERO-KEY LEAKAGE)

### 3.1. Eliminación de Credenciales en Frontend
- **Prohibición:** Ninguna API key de Google Gemini, Together AI / Ideogram, NVIDIA NIM, WhatChimp o Stripe puede estar escrita en archivos TypeScript (`.ts`, `.tsx`) que formen parte del bundle de compilación de Vite.
- **Acciones Implementadas:**
  - Se eliminó el arreglo estático `DEFAULT_NVIDIA_CLIENT_POOL` de `src/services/geminiService.ts`.
  - Se eliminó el archivo de pruebas `check_nvidia_keys.mjs` que contenía credenciales directas.
  - Se eliminaron las claves estáticas de fallback en `api/_gemini/generateCreativeImage.ts`, `api/_whatchimp/whatchimpService.ts` y `api/_whatchimp/webhookHandler.ts`.
  - Todas las claves de inferencia residen exclusivamente en las variables de entorno del servidor (Vercel Environment Variables).

### 3.2. Gestión de Entorno Seguro
| Servicio | Variable de Servidor | Exposición Cliente |
| :--- | :--- | :--- |
| **Google Gemini 2.5 Flash** | `GEMINI_API_KEY` | Nunca (Serverless) |
| **Together AI / Ideogram 4.0** | `TOGETHER_API_KEY` | Nunca (Serverless) |
| **NVIDIA NIM Super-Resolution** | `NVIDIA_API_KEY` | Nunca (Serverless) |
| **WhatChimp WhatsApp Gateway** | `WHATCHIMP_API_KEY` | Nunca (Serverless) |
| **WhatsApp Phone ID** | `WHATCHIMP_PHONE_ID` | Nunca (Serverless) |
| **Secreto de Auditoría / Admin** | `ADMIN_SECRET` | Nunca (Serverless) |

---

## 4. BLINDAJE DE CANALES DE INGRESO REGULARES

### 4.1. Canal Web de Clientes
- **Aislamiento de Perfiles:** Cada cliente solo puede leer y actualizar su propio perfil y sus proyectos en Firestore mediante la regla `isOwner(userId)`.
- **Bloqueo de Enumeración:** La regla `allow list: if isAdmin();` en `/users/{userId}` impide que un usuario malicioso descargue la lista de correos, números de teléfono o comprobantes de pago de otros clientes.
- **Bloqueo de Documentos de Asesoría:** Solo el administrador (`isAdmin()`) puede crear o modificar registros en la colección `/advisories/{advisoryId}`.
- **Auditoría de Inferencia:** Los logs del motor (`/inference_logs`) son privados y solo legibles por el Administrador.

### 4.2. Canal de WhatsApp (FUTURA LITE)
- **Anti-Spoofing en la Línea VIP del Propietario (`584129486239`):**
  - Las instrucciones de aprobación rápida de pago ("Aprobado", "Aprobar", "Listo") solo se procesan si el mensaje proviene de la estructura legítima del webhook de WhatsApp / WhatChimp.
  - Peticiones HTTP simuladas o intentos de inyección externa que no provengan del webhook autenticado son rechazadas y registradas.
- **Deduplicación Anti-Replay:**
  - Cada mensaje entrante es verificado contra una tabla en memoria de identificadores únicos (`msgId`). Si un atacante intenta reenviar un mensaje para forzar múltiples renders o consumos, el sistema lo descarta silenciosamente con `status: ignored_duplicate`.
- **Protección del Diagnóstico en Vivo (`/api/whatchimp/debug-log`):**
  - Este endpoint histórico ahora exige autenticación mediante el encabezado `x-admin-key` o parámetro secreto. Solicitudes externas no autorizadas reciben un error `403 Forbidden`.

### 4.3. Consola Administrativa y Monitor de Datos (`/api/admin/*`)
- Endpoints como `/api/admin/whatsapp/data` (que expone la lista de clientes de WhatsApp y pedidos) y acciones de habilitación manual (`UNIFIED_ENABLE`, `APPROVE_ORDER`, `ADD_CREDITS`) exigen `ADMIN_SECRET`.
- Si se accede desde un navegador web sin autorización, el servidor retorna una página de **ACCESO RESTRINGIDO** estilizada sin revelar datos internos.

---

## 5. CONTROL DE ACCESO ADMINISTRATIVO MAESTRO

### 5.1. Cierre de PINs y Claves Hardcodeadas
- Se eliminó de raíz la contraseña `'Maryolis123.'` y el bypass de `localStorage` (`futura_admin_unlocked`).
- Se eliminó la clave secundaria de mantenimiento (`'Futura2026!'`).

### 5.2. Regla Criptográfica de Identidad
- El acceso al `AdminPanel`, herramientas de soporte interno y auditoría exige sesión activa en Firebase Authentication con el correo electrónico oficial verificado:
  $$\text{Acceso Permitido} \iff \text{user.email.toLowerCase()} == \text{"heczaroficial@gmail.com"}$$
- Si un usuario no autenticado o con otra cuenta de Google intenta acceder:
  - En el frontend: Se muestra una pantalla de bloqueo roja con el mensaje *"Acceso Exclusivo de Administrador"*, impidiendo el renderizado de cualquier dato de clientes.
  - En Firestore: Cualquier intento de consultar colecciones ajenas es rechazado a nivel de base de datos por `firestore.rules`.

---

## 6. PLAN DE RESPUESTA ANTE INCIDENTES DE HACKEO (PLAYBOOK)

En caso de sospecha de compromiso, anomalía de tráfico o ataque cibernético, se debe seguir este procedimiento inmediato:

```
[ PASO 1: DETECCIÓN ] ──► [ PASO 2: CONTENCIÓN ] ──► [ PASO 3: ROTACIÓN ] ──► [ PASO 4: AUDITORÍA ]
     Anomalías                Modo Aislamiento           Rotación de Llaves       Revisión de Logs
```

### Paso 1: Detección y Alerta
- **Indicadores de Compromiso (IoC):**
  - Pico anormal de costos o llamadas a la API de Ideogram / Together AI sin incremento en ventas registradas.
  - Intentos masivos de consulta a `/api/admin/*` devueltos con código 403.
  - Mensajes de webhook con payloads alterados o sin identificadores válidos.

### Paso 2: Contención Inmediata (Modo Aislamiento)
1. **Activar Pantalla de Mantenimiento:**
   - En Vercel Environment Variables, activar la bandera de mantenimiento si es necesario, o restringir temporalmente el webhook de WhatsApp cambiando `WHATCHIMP_API_KEY`.
2. **Desconexión de Sesiones:**
   - Desde la Consola de Firebase (`Authentication`), revocar todos los tokens de sesión de usuarios no verificados.

### Paso 3: Rotación Inmediata de Llaves de API
Si se sospecha la filtración de alguna clave de servidor:
1. **Google Gemini:** Ir a [Google AI Studio](https://aistudio.google.com/) -> Revocar la clave anterior y generar una nueva. Actualizar `GEMINI_API_KEY` en Vercel.
2. **Together AI (Ideogram):** Ir a [Together AI Settings](https://api.together.ai/settings/api-keys) -> Eliminar la clave comprometida y crear una nueva. Actualizar `TOGETHER_API_KEY` en Vercel.
3. **NVIDIA NIM:** Ir a [build.nvidia.com](https://build.nvidia.com/) -> Regenerar API Key. Actualizar `NVIDIA_API_KEY` en Vercel.
4. **WhatChimp:** Regenerar el token del webhook en el panel de WhatChimp y sincronizarlo en Vercel.
5. **Redeploy Instantáneo:** Ejecutar `npx vercel --prod` para aplicar las nuevas claves a todo el clúster en menos de 60 segundos.

### Paso 4: Depuración y Restauración Maestra (0km)
- El sistema cuenta con la función **Depuración Maestra (0km)** dentro de `AdminPanel.tsx` (`RESET-0KM`), accesible únicamente por `heczaroficial@gmail.com`.
- Esta función permite purgar cuentas espuria o adulteradas, restablecer marcas huérfanas y blindar la cuenta del propietario con 999,999 créditos y vigencia perpetua.

---

## 7. MATRIZ DE AUDITORÍA Y REGISTRO PERMANENTE

| Evento | Registro | Ubicación | Visibilidad |
| :--- | :--- | :--- | :--- |
| **Inferencia de Flyer/Logo/Mockup** | Tipo, costo USD, créditos, marca, prompt | `inference_logs` / Memoria de Servidor | Solo Administrador |
| **Acciones de Operador** | Aprobación de pago, recarga manual, eliminación | `/audit_logs` (Firebase) | Solo Administrador |
| **Webhooks Recibidos** | Hit ID, IP, remitente, duplicados | Memoria de Servidor / `whatchimpDebugLog` | Solo Administrador con token |
| **Intentos de Acceso Denegado** | HTTP 403 en endpoints protegidos | Vercel Function Runtime Logs | Solo Administrador |

---

## 8. CERTIFICACIÓN DE CUMPLIMIENTO

- [x] **Cero Claves Abiertas en Frontend:** Verificado. No hay tokens en `src/` ni en los archivos empaquetados.
- [x] **Bypass de Contraseñas Eliminado:** Verificado. `Maryolis123.` y `Futura2026!` removidos.
- [x] **Consola Administrativa Blindada:** Exclusiva para `heczaroficial@gmail.com` vía Google OAuth2.
- [x] **Firestore Hardened:** Reglas de seguridad estrictas contra enumeración de usuarios y alteración de documentos.
- [x] **Endpoints Backend Protegidos:** Verificación de token `ADMIN_SECRET` y respuestas 403 en `/api/admin/*` y `/api/whatchimp/debug-log`.
- [x] **Anti-Spoofing en WhatsApp:** Validación de integridad en la línea VIP de aprobación del propietario.
