/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DevStation.tsx — Sucursal Antigravity & Estación de Desarrollo IA
 * Permite al administrador (heczaroficial@gmail.com) instruir en lenguaje natural,
 * ver un PLAN DE IMPLEMENTACIÓN textual con explicación de cambios antes de hacer push,
 * revisar el comparador de código (Diff) y desplegar en 1 clic a GitHub / Vercel.
 */
import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import {
  Terminal,
  Play,
  CheckCircle,
  AlertTriangle,
  GitCommit,
  Github,
  Key,
  Code,
  Loader2,
  FolderOpen,
  Eye,
  Sparkles,
  X,
  Zap,
  Layers,
  BookOpen,
  Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

// ─── Simple Diff Generator Algorithm ──────────────────────────────────────────

interface DiffLine {
  type: 'added' | 'removed' | 'normal';
  text: string;
  lineNum?: number;
}

function generateDiff(original: string, modified: string): DiffLine[] {
  const origLines = original.split('\n');
  const modLines = modified.split('\n');
  const diff: DiffLine[] = [];

  let i = 0, j = 0;
  while (i < origLines.length || j < modLines.length) {
    if (i < origLines.length && j < modLines.length && origLines[i].trim() === modLines[j].trim()) {
      diff.push({ type: 'normal', text: origLines[i], lineNum: i + 1 });
      i++;
      j++;
    } else {
      let lookAheadMatches = false;
      const limit = 8; // Look ahead limit

      for (let k = 1; k <= limit; k++) {
        if (i + k < origLines.length && origLines[i + k].trim() === modLines[j].trim()) {
          for (let m = 0; m < k; m++) {
            diff.push({ type: 'removed', text: origLines[i + m], lineNum: i + m + 1 });
          }
          i += k;
          lookAheadMatches = true;
          break;
        }
        if (j + k < modLines.length && origLines[i].trim() === modLines[j + k].trim()) {
          for (let m = 0; m < k; m++) {
            diff.push({ type: 'added', text: modLines[j + m] });
          }
          j += k;
          lookAheadMatches = true;
          break;
        }
      }

      if (!lookAheadMatches) {
        if (i < origLines.length) {
          diff.push({ type: 'removed', text: origLines[i], lineNum: i + 1 });
          i++;
        }
        if (j < modLines.length) {
          diff.push({ type: 'added', text: modLines[j] });
          j++;
        }
      }
    }
  }
  return diff;
}

export interface AntigravityPlan {
  summary: string;
  whatChanges: string;
  visualImpact: string;
  technicalDetails: string;
  markdownPlan: string;
  suggestedCommitMessage?: string;
}

interface DevStationProps {
  profile?: any;
  onUpdateProfile?: (p: any) => void;
}

export default function DevStation({ profile, onUpdateProfile }: DevStationProps) {
  const [githubPat, setGithubPat] = useState(() => {
    return profile?.githubPat || localStorage.getItem('futura_github_pat') || '';
  });
  
  useEffect(() => {
    if (profile?.githubPat) {
      setGithubPat(profile.githubPat);
    }
  }, [profile?.githubPat]);

  const [showTokenInput, setShowTokenInput] = useState(() => {
    return !(profile?.githubPat || localStorage.getItem('futura_github_pat'));
  });

  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'previewing' | 'ready_to_commit' | 'committing' | 'done' | 'error'>('idle');
  const [activeInspectorTab, setActiveInspectorTab] = useState<'plan' | 'diff' | 'code' | 'logs'>('plan');
  
  const [logMessages, setLogMessages] = useState<string[]>([]);
  const [suggestedFiles, setSuggestedFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('');
  
  const [diffData, setDiffData] = useState<{
    original: string;
    modified: string;
    sha: string;
    lines: DiffLine[];
  } | null>(null);

  const [antigravityPlan, setAntigravityPlan] = useState<AntigravityPlan | null>(null);

  const [commitMsg, setCommitMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [commitResult, setCommitResult] = useState<{ sha: string; url: string } | null>(null);

  const logsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logMessages]);

  const addLog = (msg: string) => {
    setLogMessages(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleSaveToken = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('futura_github_pat', githubPat);
    if (onUpdateProfile && profile) {
      onUpdateProfile({
        ...profile,
        githubPat: githubPat
      });
    }
    setShowTokenInput(false);
    addLog("✓ Token de acceso de GitHub guardado de forma segura.");
  };

  // ── Step 1: Analyze instruction ──────────────────────────────────────────────

  const handleAnalyze = async () => {
    if (!prompt.trim()) return;
    if (!githubPat) {
      setShowTokenInput(true);
      return;
    }

    setStatus('analyzing');
    setLogMessages([]);
    setErrorMsg('');
    setDiffData(null);
    setAntigravityPlan(null);
    setCommitResult(null);
    setActiveInspectorTab('plan');

    addLog("🚀 Iniciando Sucursal Antigravity de FUTURA...");
    addLog("Consultando árbol de código de GitHub (heczar/future @ main)...");

    try {
      const geminiKey = localStorage.getItem('user_gemini_api_key') || '';
      const res = await fetch('/api/admin/dev-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-github-pat': githubPat,
          'x-gemini-api-key': geminiKey
        },
        body: JSON.stringify({
          action: 'analyze',
          prompt: prompt
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Fallo al analizar la instrucción.');
      }

      const data = await res.json();
      addLog(`Plan preliminar: ${data.explanation}`);
      
      if (data.files && data.files.length > 0) {
        setSuggestedFiles(data.files);
        setSelectedFile(data.files[0]);
        addLog(`Archivos clave a intervenir: ${data.files.join(', ')}`);
        setStatus('previewing');
        // Auto trigger preview for the most relevant file
        await handleGeneratePreview(data.files[0]);
      } else {
        throw new Error("No se pudo identificar ningún archivo relacionado con tu requerimiento.");
      }

    } catch (err: any) {
      setErrorMsg(err.message || 'Error durante el análisis.');
      setStatus('error');
      addLog(`⚠️ ERROR: ${err.message}`);
    }
  };

  // ── Step 2: Generate code preview & Antigravity plan ──────────────────────────

  const handleGeneratePreview = async (file: string) => {
    setStatus('previewing');
    setSelectedFile(file);
    addLog(`Descargando contenido de "${file}" desde GitHub...`);

    try {
      const geminiKey = localStorage.getItem('user_gemini_api_key') || '';
      const res = await fetch('/api/admin/dev-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-github-pat': githubPat,
          'x-gemini-api-key': geminiKey
        },
        body: JSON.stringify({
          action: 'preview',
          prompt: prompt,
          filePath: file
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Fallo al generar vista previa.');
      }

      const data = await res.json();
      addLog("Código fuente recibido.");
      addLog("Generando Plan de Implementación textual y cambios de código...");

      const lines = generateDiff(data.originalContent, data.modifiedContent);
      setDiffData({
        original: data.originalContent,
        modified: data.modifiedContent,
        sha: data.sha,
        lines: lines
      });

      if (data.plan) {
        setAntigravityPlan(data.plan);
        if (data.plan.suggestedCommitMessage) {
          setCommitMsg(data.plan.suggestedCommitMessage);
        } else {
          setCommitMsg(`refactor(${file.split('/').pop()}): ${data.plan.summary || 'actualización'}`);
        }
      } else {
        setCommitMsg(`refactor(admin): modificar ${file.split('/').pop()} segun requerimiento`);
      }

      addLog("✅ Plan de Implementación y Comparador de Código listos para revisión.");
      setStatus('ready_to_commit');
      setActiveInspectorTab('plan');

    } catch (err: any) {
      setErrorMsg(err.message || 'Error al generar vista previa.');
      setStatus('error');
      addLog(`⚠️ ERROR: ${err.message}`);
    }
  };

  // ── Step 3: Commit and deploy ────────────────────────────────────────────────

  const handleCommit = async () => {
    if (!diffData || !selectedFile) return;

    setStatus('committing');
    addLog(`Creando commit y empujando cambios de "${selectedFile}" a GitHub...`);

    try {
      const geminiKey = localStorage.getItem('user_gemini_api_key') || '';
      const res = await fetch('/api/admin/dev-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-github-pat': githubPat,
          'x-gemini-api-key': geminiKey
        },
        body: JSON.stringify({
          action: 'commit',
          filePath: selectedFile,
          content: diffData.modified,
          sha: diffData.sha,
          commitMessage: commitMsg
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Fallo al realizar el commit.');
      }

      const data = await res.json();
      setCommitResult({
        sha: data.sha,
        url: data.htmlUrl
      });
      addLog(`✓ Commit registrado en GitHub: ${data.sha.slice(0, 7)}`);
      addLog("🚀 Vercel detectó el nuevo commit. Iniciando compilación de producción automática...");
      setStatus('done');

    } catch (err: any) {
      setErrorMsg(err.message || 'Error durante el commit.');
      setStatus('error');
      addLog(`⚠️ ERROR: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* ── Antigravity Hub Header ── */}
      <div className="glass-panel p-6 sm:p-8 rounded-[2.5rem] border border-brand-primary/20 bg-gradient-to-br from-brand-primary/10 via-surface-950/80 to-transparent flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-brand-primary/20 border border-brand-primary/40 rounded-full text-brand-primary font-mono text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              Sucursal Antigravity Directa
            </span>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[8px] font-bold uppercase rounded-full">
              heczar/future @ main
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Terminal className="w-6 h-6 text-brand-primary" /> Estación de Desarrollo & Edición en Vivo
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Escribe en lenguaje natural el cambio que deseas en la página. Antigravity te presentará una <strong>explicación textual detallada</strong> de lo que modificará antes de hacer el push, permitiéndote revisar el plan y el código para desplegar a Vercel en 1 clic.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setShowTokenInput(s => !s)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-xs font-mono font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <Key className="w-3.5 h-3.5 text-brand-primary" />
            {githubPat ? 'GitHub Conectado ✓' : 'Configurar GitHub'}
          </button>
        </div>
      </div>

      {/* ── Token Setup Modal ── */}
      <AnimatePresence>
        {showTokenInput && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-panel p-6 rounded-3xl border-brand-primary/30 bg-brand-primary/5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-black uppercase tracking-wider text-brand-primary flex items-center gap-2">
                <Github className="w-4 h-4" /> Token de Acceso Personal de GitHub (repo & contents:write)
              </h3>
              <button onClick={() => setShowTokenInput(false)} className="text-slate-500 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveToken} className="space-y-3">
              <p className="text-xs text-slate-400">
                Para que Antigravity pueda leer archivos y hacer commits directos a tu repositorio <code>heczar/future</code>, ingresa tu GitHub Personal Access Token con permisos de escritura.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={githubPat}
                  onChange={e => setGithubPat(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white placeholder:text-slate-600 outline-none focus:border-brand-primary/40 font-mono"
                />
                <button type="submit" className="px-6 py-3 bg-brand-primary text-white rounded-2xl text-xs font-mono font-bold uppercase tracking-wider hover:bg-brand-primary/80 transition-all cursor-pointer">
                  Guardar
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Error Banner ── */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="font-semibold">{errorMsg}</p>
        </div>
      )}

      {/* ── Main Layout: Prompt vs Inspector ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Command, File Selector & Terminal (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Prompt Form */}
          <div className="glass-panel p-6 rounded-3xl border-white/5 space-y-4 bg-surface-950/40">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-mono font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Code className="w-4 h-4 text-brand-primary" /> ¿Qué cambio deseas hacer en la página?
              </h3>
            </div>
            
            <div className="space-y-3">
              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Describe con tus palabras lo que quieres ajustar. Ejemplo:&#10;• 'Cambia el botón principal a color verde esmeralda y agrégale un ícono de cohete'&#10;• 'Modifica el texto del banner de inicio para que diga Bienvenidos a la nueva era del marketing'&#10;• 'Añade una tarjeta informativa en la sección de marcas explicando cómo subir logos'..."
                rows={5}
                disabled={status === 'analyzing' || status === 'previewing' || status === 'committing'}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 outline-none focus:border-brand-primary/50 transition-all resize-none leading-relaxed font-sans"
              />

              {/* Quick suggestion chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block w-full">Sugerencias rápidas:</span>
                {[
                  "Ajustar textos de bienvenida en el Dashboard",
                  "Cambiar estilos y colores de botones",
                  "Modificar descripciones en la sección de Copys",
                  "Refinar diseño del editor de lienzo en Studio"
                ].map((sug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPrompt(sug)}
                    className="text-[9px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-brand-primary/10 border border-white/5 text-slate-400 hover:text-white transition-all text-left cursor-pointer"
                  >
                    + {sug}
                  </button>
                ))}
              </div>

              <button
                onClick={handleAnalyze}
                disabled={!prompt.trim() || status === 'analyzing' || status === 'previewing' || status === 'committing'}
                className="w-full py-4 bg-brand-primary disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer shadow-lg shadow-brand-primary/20 mt-2"
              >
                {status === 'analyzing' || status === 'previewing' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Antigravity Preparando Plan y Código...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generar Plan de Cambio & Código
                  </>
                )}
              </button>
            </div>
          </div>

          {/* File Selector if multiple files suggested */}
          {suggestedFiles.length > 0 && (
            <div className="glass-panel p-4 rounded-2xl border-white/5 bg-surface-950/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-brand-primary shrink-0" />
                <span className="text-xs font-bold text-white">Archivo Activo:</span>
              </div>
              
              <select
                value={selectedFile}
                onChange={e => handleGeneratePreview(e.target.value)}
                disabled={status === 'analyzing' || status === 'previewing' || status === 'committing'}
                className="bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-brand-primary/50 cursor-pointer font-mono max-w-[240px]"
              >
                {suggestedFiles.map(file => (
                  <option key={file} value={file}>{file}</option>
                ))}
              </select>
            </div>
          )}

          {/* Console / Log Terminal */}
          <div className="glass-panel rounded-3xl border-white/5 overflow-hidden flex flex-col h-[240px] bg-surface-950/40">
            <div className="px-4 py-3 bg-black/50 border-b border-white/5 flex items-center justify-between">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" /> Terminal de Acciones Antigravity
              </span>
              {logMessages.length > 0 && (
                <button onClick={() => setLogMessages([])} className="text-[8px] text-slate-500 hover:text-slate-300 font-mono cursor-pointer">
                  Limpiar
                </button>
              )}
            </div>
            <div ref={logsContainerRef} className="flex-1 bg-black/30 p-4 font-mono text-[10px] text-slate-400 overflow-y-auto space-y-1.5 custom-scrollbar">
              {logMessages.length === 0 ? (
                <div className="text-slate-600 italic">Esperando que ingreses una instrucción para generar el plan...</div>
              ) : (
                logMessages.map((log, idx) => (
                  <div key={idx} className={cn(
                    "leading-relaxed whitespace-pre-wrap",
                    log.includes('⚠️ ERROR') ? 'text-red-400 font-semibold' :
                    log.includes('✓') || log.includes('🚀') || log.includes('✅') ? 'text-emerald-400' : ''
                  )}>
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Antigravity Plan & Code Inspector (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Inspector Tabs Header */}
          <div className="glass-panel rounded-3xl border-white/5 overflow-hidden flex flex-col min-h-[480px] bg-surface-950/50 shadow-2xl">
            
            {/* Inspector Tab Bar */}
            <div className="px-4 py-3 bg-black/60 border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveInspectorTab('plan')}
                  className={`px-3 py-1.5 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeInspectorTab === 'plan'
                      ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/20'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  📋 Plan & Explicación Textual
                </button>

                <button
                  type="button"
                  onClick={() => setActiveInspectorTab('diff')}
                  className={`px-3 py-1.5 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeInspectorTab === 'diff'
                      ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/20'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  🔍 Comparador (Diff)
                </button>

                <button
                  type="button"
                  onClick={() => setActiveInspectorTab('code')}
                  className={`px-3 py-1.5 rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeInspectorTab === 'code'
                      ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/20'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  💻 Código Nuevo
                </button>
              </div>

              {diffData && (
                <div className="flex items-center gap-2 text-[9px] font-mono">
                  <span className="text-emerald-400">+{diffData.lines.filter(l => l.type === 'added').length}</span>
                  <span className="text-red-400">-{diffData.lines.filter(l => l.type === 'removed').length}</span>
                  <span className="text-slate-500">líneas</span>
                </div>
              )}
            </div>

            {/* Content Area Based on Active Tab */}
            <div className="flex-1 p-6 overflow-y-auto max-h-[520px] custom-scrollbar text-left font-sans">
              
              {/* TAB 1: ANTIGRAVITY PLAN & TEXTUAL EXPLANATION */}
              {activeInspectorTab === 'plan' && (
                <div className="space-y-6">
                  {!antigravityPlan ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-20 text-slate-600 space-y-3">
                      <Sparkles className="w-10 h-10 text-slate-700 animate-pulse" />
                      <h4 className="text-sm font-bold text-slate-400">Sin Plan Generado Aún</h4>
                      <p className="text-xs max-w-sm text-slate-500 leading-relaxed">
                        Escribe a la izquierda qué deseas modificar en la página y Antigravity redactará aquí una explicación completa con los cambios que tiene pensado realizar antes de publicar.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5 animate-enter">
                      {/* Summary Banner */}
                      <div className="p-5 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 space-y-2">
                        <div className="flex items-center gap-2 text-brand-primary font-mono text-[9px] font-bold uppercase tracking-widest">
                          <Zap className="w-3.5 h-3.5" />
                          Resumen del Ajuste en Lenguaje Claro
                        </div>
                        <h3 className="text-base font-bold text-white">
                          {antigravityPlan.summary}
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {antigravityPlan.whatChanges}
                        </p>
                      </div>

                      {/* Visual Impact Card */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-1.5">
                          <div className="flex items-center gap-2 text-emerald-400 font-mono text-[9px] font-bold uppercase tracking-wider">
                            <Eye className="w-3.5 h-3.5" />
                            ¿Qué verás en la Pantalla?
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {antigravityPlan.visualImpact}
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/20 space-y-1.5">
                          <div className="flex items-center gap-2 text-purple-400 font-mono text-[9px] font-bold uppercase tracking-wider">
                            <Cpu className="w-3.5 h-3.5" />
                            Detalles Técnicos Modificados
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {antigravityPlan.technicalDetails}
                          </p>
                        </div>
                      </div>

                      {/* Markdown Plan View */}
                      <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2">
                          <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                            Documento de Implementación Completo
                          </span>
                          <span className="text-[9px] font-mono text-brand-primary">
                            {selectedFile}
                          </span>
                        </div>
                        <div className="prose prose-invert prose-sm max-w-none text-xs text-slate-300 leading-relaxed">
                          <Markdown>{antigravityPlan.markdownPlan}</Markdown>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CODE DIFF */}
              {activeInspectorTab === 'diff' && (
                <div>
                  {!diffData ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-20 text-slate-600">
                      <Eye className="w-8 h-8 text-slate-700 mb-2" />
                      <p className="font-semibold text-xs text-slate-400">Sin diferencias que mostrar</p>
                      <p className="text-[10px] max-w-xs mt-1 text-slate-500">Genera un requerimiento para ver las adiciones y eliminaciones exactas.</p>
                    </div>
                  ) : (
                    <div className="space-y-0.5 font-mono text-[11px] leading-relaxed">
                      {diffData.lines.map((line, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            'flex py-0.5 px-2 rounded',
                            line.type === 'added' ? 'bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-500' :
                            line.type === 'removed' ? 'bg-red-500/10 text-red-400 border-l-2 border-red-500' :
                            'text-slate-400 hover:bg-white/5'
                          )}
                        >
                          <span className="w-8 text-slate-600 inline-block select-none text-right pr-2">
                            {line.type === 'removed' ? line.lineNum : line.type === 'normal' ? line.lineNum : ''}
                          </span>
                          <span className="w-4 text-center inline-block select-none mr-2 font-black">
                            {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                          </span>
                          <span className="whitespace-pre-wrap flex-1">{line.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: FULL CODE */}
              {activeInspectorTab === 'code' && (
                <div>
                  {!diffData ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-20 text-slate-600">
                      <Code className="w-8 h-8 text-slate-700 mb-2" />
                      <p className="font-semibold text-xs text-slate-400">Sin archivo cargado</p>
                    </div>
                  ) : (
                    <pre className="font-mono text-[11px] text-slate-300 leading-relaxed bg-black/40 p-4 rounded-2xl border border-white/5 overflow-x-auto whitespace-pre">
                      {diffData.modified}
                    </pre>
                  )}
                </div>
              )}

            </div>
          </div>

          {/* Commit & Deploy Action Bar */}
          <AnimatePresence>
            {status === 'ready_to_commit' && diffData && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="glass-panel p-6 rounded-3xl border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-surface-950 to-transparent space-y-4 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <GitCommit className="w-5 h-5 animate-pulse" />
                    <h3 className="text-xs font-mono font-black uppercase tracking-wider">Aprobar Plan y Desplegar en Vercel</h3>
                  </div>
                  <span className="text-[9px] font-mono text-slate-400">
                    Rama: <strong>main</strong>
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Mensaje de Commit para GitHub
                    </label>
                    <input
                      type="text"
                      value={commitMsg}
                      onChange={e => setCommitMsg(e.target.value)}
                      placeholder="Escribe el mensaje de commit..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-emerald-500/50 font-mono"
                    />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleCommit}
                      className="flex-1 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-mono font-black uppercase tracking-wider rounded-2xl hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                    >
                      <GitCommit className="w-4 h-4" />
                      Aprobar Plan y Hacer Push a Producción
                    </button>
                    <button
                      onClick={() => { setDiffData(null); setAntigravityPlan(null); setStatus('idle'); }}
                      className="px-6 py-3.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-2xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border border-white/5"
                    >
                      Descartar
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Deploy Confirmation Done */}
          <AnimatePresence>
            {status === 'done' && commitResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="glass-panel p-6 rounded-3xl border-emerald-500/40 bg-emerald-500/10 space-y-4 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">¡Cambios Aplicados y Desplegados con Éxito!</h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto leading-relaxed">
                    El commit se envió directamente a la rama principal de GitHub. Vercel ha iniciado la compilación automática y tu página web se actualizará en unos segundos.
                  </p>
                </div>
                <div className="flex justify-center gap-3 pt-2">
                  <a
                    href={commitResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl text-xs font-mono font-bold text-white transition-all"
                  >
                    <Github className="w-4 h-4" /> Ver Commit en GitHub
                  </a>
                  <button
                    onClick={() => { setPrompt(''); setDiffData(null); setAntigravityPlan(null); setStatus('idle'); }}
                    className="px-5 py-2.5 bg-brand-primary text-white rounded-xl text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Hacer Otro Cambio
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
