import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function listFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFiles(full, exts));
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

test('SDD: archivos base del sistema están presentes', () => {
  for (const rel of ['SPEC.md', 'AGENTS.md', 'specs/template.md', 'src/constants/futuraConfig.ts']) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Falta archivo SDD obligatorio: ${rel}`);
  }
});

test('Vercel ESM: todos los imports relativos en server.ts y api/ terminan en .js', () => {
  const files = [
    path.join(ROOT, 'server.ts'),
    ...listFiles(path.join(ROOT, 'api'), ['.ts', '.js']),
  ];
  const bad = [];
  const importRe = /(?:from\s+['"]|import\s*\(\s*['"])(\.\.?\/[^'"]+)['"]/g;
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    let m;
    while ((m = importRe.exec(src)) !== null) {
      const target = m[1];
      if (!target.endsWith('.js') && !target.endsWith('.json')) {
        bad.push(`${path.relative(ROOT, f)} -> ${target}`);
      }
    }
  }
  assert.deepEqual(bad, [], `Imports relativos sin extensión .js detectados:\n${bad.join('\n')}`);
});

test('Seguridad: vite.config.ts, .vercelignore y geminiService.ts no exponen secretos', () => {
  const viteCfg = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
  assert.ok(!viteCfg.includes('GEMINI_API_KEY'), 'vite.config.ts no debe inyectar GEMINI_API_KEY en el cliente');

  const vercelIgnore = fs.readFileSync(path.join(ROOT, '.vercelignore'), 'utf8');
  assert.ok(/^\.env$/m.test(vercelIgnore), '.vercelignore debe excluir .env');

  const geminiSvc = fs.readFileSync(path.join(ROOT, 'src/services/geminiService.ts'), 'utf8');
  assert.ok(!geminiSvc.includes('AQ.Ab8RN6'), 'geminiService.ts no debe contener claves hardcodeadas');

  const stripeH = fs.readFileSync(path.join(ROOT, 'api/_admin/stripeHandler.ts'), 'utf8');
  assert.ok(!/sk_(test|live)_/.test(stripeH), 'stripeHandler.ts no debe contener claves Stripe hardcodeadas');

  const wcH = fs.readFileSync(path.join(ROOT, 'api/_whatchimp/webhookHandler.ts'), 'utf8');
  assert.ok(!wcH.includes('AQ.Ab8RN6'), 'webhookHandler.ts no debe contener claves Gemini hardcodeadas');
});

test('Seguridad API: /api/download-file y /api/proxy-image validan URL segura (anti-SSRF)', () => {
  const apiIndex = fs.readFileSync(path.join(ROOT, 'api/index.ts'), 'utf8');
  assert.ok(apiIndex.includes('isSafeRemoteUrl'), 'api/index.ts debe validar URLs remotas con isSafeRemoteUrl');
});

test('Sin pre-ventana de Masterclass y sin eventos vencidos en chatWithAdvisor', () => {
  const studio = fs.readFileSync(path.join(ROOT, 'src/components/FuturaGeminiStudio.tsx'), 'utf8');
  assert.ok(!studio.includes('futura_workshop_preview_seen'), 'No debe auto-abrir pre-ventana de Masterclass');
  assert.ok(!studio.includes('<WorkshopSPEModal'), 'WorkshopSPEModal no debe montarse en FuturaGeminiStudio');

  const landing = fs.readFileSync(path.join(ROOT, 'src/components/FuturaPublicLanding.tsx'), 'utf8');
  assert.ok(!landing.includes('<WorkshopSPESection'), 'FuturaPublicLanding no debe incluir WorkshopSPESection');

  const advisor = fs.readFileSync(path.join(ROOT, 'api/_gemini/chatWithAdvisor.ts'), 'utf8');
  assert.ok(!advisor.includes('Jueves 26 de Noviembre de 2026'), 'chatWithAdvisor no debe promocionar evento vencido del 26-Nov');
});

test('Cuotas responsables: assertHasQuota valida límites diarios y mensuales de asesorías', () => {
  const tracker = fs.readFileSync(path.join(ROOT, 'src/services/consumptionTracker.ts'), 'utf8');
  assert.ok(tracker.includes("actionType === 'consult' || actionType === 'strategy'"), 'assertHasQuota debe validar consult y strategy');
  assert.ok(tracker.includes('CONSULT_QUOTA_EXHAUSTED'), 'assertHasQuota debe lanzar CONSULT_QUOTA_EXHAUSTED al agotar asesorías');
});

test('SPE 5 Fases, Ecosistema Unificado (Sandbox + 14 Días) y Quiénes Somos integrados', () => {
  const cfg = fs.readFileSync(path.join(ROOT, 'src/constants/futuraConfig.ts'), 'utf8');
  for (const phase of ['investigation', 'strategy', 'execution', 'optimization', 'scaling']) {
    assert.ok(cfg.includes(`id: '${phase}'`), `Falta fase SPE ${phase} en futuraConfig.ts`);
  }
  for (const proj of ['vigia_vial', 'docuscan', 'cenit']) {
    assert.ok(cfg.includes(`id: '${proj}'`), `Falta proyecto Hackathon ${proj} en futuraConfig.ts`);
  }
  assert.ok(cfg.includes('4.° Lugar') && cfg.includes('11.° Lugar'), 'futuraConfig.ts debe registrar 4° y 11° lugar del Hackathon');
  assert.ok(cfg.includes('IMPLEMENTATION_14_DAYS_PHASES'), 'futuraConfig.ts debe incluir esquema de implementación en 14 días');

  const unified = fs.readFileSync(path.join(ROOT, 'src/components/FuturaUnifiedEcosystemHub.tsx'), 'utf8');
  assert.ok(unified.includes('AdvisoryHub') && unified.includes('HackathonShowcaseHub') && unified.includes('AssetGuardLanding'), 'FuturaUnifiedEcosystemHub debe empaquetar SPE, Hackathon y AssetGuard');
  assert.ok(unified.includes('SANDBOX_PRESETS'), 'FuturaUnifiedEcosystemHub debe incluir entorno Sandbox de pruebas');

  const about = fs.readFileSync(path.join(ROOT, 'src/components/AboutUsHub.tsx'), 'utf8');
  assert.ok(about.includes('SPE') && about.includes('HACKATHON_AWARDS'), 'AboutUsHub debe integrar Sistema SPE y logros del Hackathon');

  const sidebar = fs.readFileSync(path.join(ROOT, 'src/components/Sidebar.tsx'), 'utf8');
  assert.ok(sidebar.includes('quienes_somos') && sidebar.includes('sandbox') && sidebar.includes('biblioteca'), 'Sidebar debe incluir Sistema Unificado, Sandbox, Biblioteca PDF y Quiénes Somos');
  assert.ok(fs.existsSync(path.join(ROOT, 'public/downloads/enciclopedia/Enciclopedia_Implementacion_14_Dias_FUTURA.pdf')), 'Debe existir Enciclopedia PDF 14 Días');
  assert.ok(fs.existsSync(path.join(ROOT, 'public/downloads/enciclopedia/Guia_AssetGuard_SHA_Industrial_FUTURA.pdf')), 'Debe existir Guía AssetGuard SHA PDF');
  assert.ok(fs.existsSync(path.join(ROOT, 'public/downloads/enciclopedia/Compendio_Ecosistema_FUTURA_y_Logros_2026.pdf')), 'Debe existir Compendio Logros 2026 PDF');
});

test('Diseñador Inteligente: los 24 comandos / están registrados e integrados en el pipeline', () => {
  const engineSrc = fs.readFileSync(path.join(ROOT, 'src/services/designCommandsEngine.ts'), 'utf8');
  const expectedCommands = [
    'infographic', 'stepbystep', 'comparison', 'pricecard', 'featuremap', 'sizechart', 'howitworks', 'faqcard',
    'christmasset', 'mothersday', 'blackfriday', 'valentine', 'summerscene', 'rainyscene', 'anniversary', 'newyear',
    'keepproduct', 'nofakelabel', 'brandcolors', 'samefont', 'lesstext', 'fixspelling', 'realshadow', 'printready'
  ];
  for (const cmd of expectedCommands) {
    assert.ok(engineSrc.includes(`id: '${cmd}'`), `Falta comando /${cmd} en designCommandsEngine.ts`);
  }

  for (const rel of [
    'api/_gemini/loadOpenDesignSkill.ts',
    'api/_gemini/chatWithAdvisor.ts',
    'api/_gemini/generateCreativeImage.ts',
    'api/_gemini/generateSocialCopy.ts',
    'src/services/geminiService.ts',
    'src/services/flyerBackgroundEngine.ts',
    'src/components/FuturaGeminiStudio.tsx'
  ]) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(content.includes('designCommandsEngine'), `${rel} debe integrar designCommandsEngine`);
  }
});
