# RFC-002: Hub Unificado (SPE + Hackathon 2026 + AssetGuard™ + 14 Días) y Sección Quiénes Somos

- **Sección de `SPEC.md` afectada:** 1. Propósito y Modelo Integral de Negocio / 2. Arquitectura e Invariantes
- **Motivación:** Empaquetar en un solo sistema interactivo el Hub Central SPE (5 Fases), Muestras Hackathon Venezuela Innova 2026 (4.° Lugar Centinela Documental / 11.° Lugar Desarrollo IA), AssetGuard™ Industrial y la Implementación en 14 Días con descargas de documentos y consultas IA; además crear una sección dedicada en el Sidebar para **Quiénes Somos** integrando la trayectoria, logros del Hackathon y la Masterclass de Marketing SPE (sin fechas vencidas ni auto-popups).
- **Archivos en alcance:**
  - `src/constants/futuraConfig.ts`
  - `src/components/FuturaUnifiedEcosystemHub.tsx`
  - `src/components/AboutUsHub.tsx`
  - `src/components/Sidebar.tsx`
  - `src/App.tsx`
  - `tests/contracts.test.mjs`
- **Invariantes a preservar:**
  - Fuente Única de Verdad en `src/constants/futuraConfig.ts` (WhatsApp `584220596313`, Pago Móvil `0412-9486239`, RIF `V-24829302-7`).
  - Sin reintroducir auto-popup ni evento vencido del 26-Nov en `FuturaGeminiStudio` / `FuturaPublicLanding` / `chatWithAdvisor`.
  - Mantener intactas las cuotas responsables (`assertHasQuota`).
  - `npm run gate` (`tsc --noEmit && node --test tests/contracts.test.mjs && npm run build`) con 0 errores.
- **Verificación:** `npm run gate`
