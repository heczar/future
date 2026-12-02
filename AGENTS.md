# AGENTS.md — Reglas SDD para FUTURA (`futura.com.ve`)

1. **Leer `SPEC.md` primero** antes de explorar o modificar archivos en `src/`, `api/` o `server.ts`.
2. **Micro-spec previa:** si vas a cambiar lógica de cuotas, SPE, canales de atención, checkout o endpoints `api/`, documenta el cambio brevemente usando `specs/template.md`.
3. **Invariantes críticos de producción:**
   - Todos los imports relativos en `server.ts` y `api/**/*.ts` deben mantener la extensión `.js` (requerido por Node ESM en Vercel).
   - No exponer `GEMINI_API_KEY` ni secretos en `vite.config.ts` ni en código cliente.
   - No reintroducir la pre-ventana de Masterclass ni números/precios contradictorios fuera de `src/constants/futuraConfig.ts`.
4. **Gate de verificación obligatorio:** ejecuta `npm run gate` (`tsc --noEmit` + `node --test tests/contracts.test.mjs` + `vite build`) **siempre** antes de desplegar a Vercel (`npx vercel` preview primero; `--prod` solo tras verificar preview).
