# SPEC — FUTURA OS (`futura.com.ve`)

## 1. Propósito y Modelo Integral de Negocio
Plataforma unificada de **Future Marketing Consult (RIF: V-24829302-7)** que integra en una sola interfaz:
1. **Hub Central SPE (5 Fases en Vivo):** Ejecución guiada de Marca (1. Investigación, 2. Estrategia, 3. Ejecución Visual, 4. Optimización 6×6 y Copys, 5. Escalamiento).
2. **Estudio Creativo & Bóveda:** Logos vectoriales, flyers 4:5/9:16, mockups 3D, entregables y manual PDF.
3. **Muestras Hackathon Venezuela Innova 2026:** Vitrina real con demos interactivas y solicitud de sistemas a medida (**VIGÍA VIAL IA**, **DOCUSCAN**, **CENIT 2.0**).
4. **Consumo Dual Transparente + Membresías:**
   - **Asesorías / Consultas SPE (texto y estrategia):** Cuotas administradas por plan (`free`: 5/día · 15/mes; `pilot` $10: 30/día · 180/mes; `pro` $22: 100/día · 700/mes; `agency` $45: 300/día · 2.500/mes; `master`: ilimitado + ajuste manual en `OperationsHub`).
   - **Tokens de Producción Visual (saldo sin vencimiento):** 1 Token = 1 flyer, mockup, propuesta de logo o corrección; 4 Tokens = lote de 4 logos; 10 Tokens = Manual PDF. Adquiribles mediante **Membresías** ($10 / $22 / $45) o **Packs de Recarga** ($5 / $15 / $30).

## 2. Arquitectura e Invariantes ("No romper")
- **Fuente Única de Configuración (`src/constants/futuraConfig.ts`):**
  - Canales oficiales centralizados: Atención Pública WhatsApp `584220596313`, Pago Móvil `0412-9486239` (RIF `V-24829302-7`, BDV 0102 / BDT 0175), Binance Pay `39180442`, Dirección `584129486239`, tasa configurable en un solo punto.
  - Prohibido hardcodear eventos vencidos (Masterclass 26-Nov) o pre-ventanas bloqueantes (`WorkshopSPEModal` auto-popup eliminado).
- **Cuotas Responsables (`src/services/consumptionTracker.ts`):**
  - `assertHasQuota` DEBE validar `dailyConsultsUsed`/`monthlyConsultsUsed` para `'consult'` y `'strategy'`, y `monthlyImagesUsed`/saldo para `'image'` y `'correction'`, devolviendo error tipado `QUOTA_EXHAUSTED` con invitación a membresía.
  - `OperationsHub` permite al Administrador Principal ajustar/resetear cuotas de asesoría y aprobar pagos en 1 clic.
- **Integridad Vercel ESM y Seguridad (`api/`, `server.ts`, `vite.config.ts`):**
  - Todos los imports relativos en `server.ts` y `api/` DEBEN terminar en `.js` (`.agents/AGENTS.md`).
  - `vite.config.ts` NUNCA debe inyectar `GEMINI_API_KEY` ni secretos en el bundle del navegador.
  - `.vercelignore` DEBE excluir `.env`, `.env.local`, `temp_assets`, `test_*.ts`.
  - `/api/download-file` y `/api/proxy-image` deben bloquear hosts locales/privados (anti-SSRF) y permitir solo `http:`/`https:`.
- **Compilación Estricta:**
  - `npm run gate` (`tsc --noEmit && node --test tests/contracts.test.mjs && npm run build`) debe pasar con **0 errores** antes de cualquier deploy.

## 3. Verificación Rápida
```bash
npm run gate
```
