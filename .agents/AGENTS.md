# Project Behavioral Rules for AI Assistants (SDD)

Ver también `SPEC.md` y `AGENTS.md` en la raíz del proyecto.

## Critical Server Integrity Rules

### 1. Do Not Break Server API Imports and File Extensions
- **Files Affected**: `server.ts`, `api/index.ts`, `api/**/*.ts`.
- **Constraint**: File extensions in relative imports must always contain the `.js` extension (e.g. `import ... from "./_gemini/chatWithAdvisor.js"`). Do not strip these extensions, as Node.js ES Modules on Vercel requires them.

### 2. Security & Client Bundle Boundary
- Never expose `GEMINI_API_KEY` or server credentials in `vite.config.ts` `define` or client components.
- Keep `.env` and `.env.local` excluded via `.vercelignore` and `.gitignore`.

### 3. SDD Gate Before Deploy
- Always run `npm run gate` (`tsc --noEmit` + `tests/contracts.test.mjs` + `npm run build`) before deploying to Vercel.
