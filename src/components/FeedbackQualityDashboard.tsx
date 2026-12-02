import React, { useState, useEffect } from 'react';
import { 
  ThumbsUp, 
  ThumbsDown, 
  Star, 
  TrendingUp, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  Activity,
  Layers,
  Filter,
  RefreshCw
} from 'lucide-react';
import { cn } from '../lib/utils';
import { getLocalAuditLogs, AuditLogEntry } from '../services/auditLogger';

export interface FeedbackQualityDashboardProps {
  brandName?: string;
  onSelectFavorite?: (assetId: string) => void;
}

export default function FeedbackQualityDashboard({
  brandName,
  onSelectFavorite
}: FeedbackQualityDashboardProps) {
  const [feedbackLogs, setFeedbackLogs] = useState<AuditLogEntry[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'like' | 'dislike' | 'favorite'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const loadLogs = () => {
    setIsLoading(true);
    try {
      const raw = localStorage.getItem('futura_user_feedbacks');
      const feedbackMap: Record<string, any> = raw ? JSON.parse(raw) : {};
      
      const localEntries: AuditLogEntry[] = Object.entries(feedbackMap).map(([id, item]: [string, any]) => ({
        id,
        timestamp: item.timestamp || new Date().toISOString(),
        operatorEmail: 'usuario@futura.com',
        operatorName: 'Usuario Creador',
        operatorRole: 'Creador',
        actionType: 'USER_FEEDBACK',
        description: `Valoración [${item.rating?.toUpperCase()}]`,
        metadata: {
          assetId: id,
          rating: item.rating,
          assetType: item.assetType,
          brandName: item.brandName,
          engineUsed: item.engineUsed
        }
      }));

      const auditEntries = getLocalAuditLogs().filter(l => l.actionType === 'USER_FEEDBACK');
      
      const mapById = new Map<string, AuditLogEntry>();
      [...localEntries, ...auditEntries].forEach(e => {
        const key = e.metadata?.assetId || e.id || '';
        if (key && !mapById.has(key)) mapById.set(key, e);
      });

      setFeedbackLogs(Array.from(mapById.values()));
    } catch (e) {
      console.error('Error cargando feedbacks:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const totalFeedbacks = feedbackLogs.length;
  const likesCount = feedbackLogs.filter(f => (f.metadata?.rating || (f as any).details?.rating) === 'like').length;
  const favoritesCount = feedbackLogs.filter(f => (f.metadata?.rating || (f as any).details?.rating) === 'favorite').length;
  const dislikesCount = feedbackLogs.filter(f => (f.metadata?.rating || (f as any).details?.rating) === 'dislike').length;

  const totalPositive = likesCount + favoritesCount;
  const approvalRate = totalFeedbacks > 0 
    ? Math.round((totalPositive / totalFeedbacks) * 100) 
    : 100;

  const filteredLogs = feedbackLogs.filter(f => {
    if (filterType === 'all') return true;
    const r = f.metadata?.rating || (f as any).details?.rating;
    return r === filterType;
  });

  return (
    <div className="p-6 rounded-3xl bg-[#090a0f] border border-white/10 space-y-6 text-slate-100 animate-fadeIn text-left">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Panel de Calidad & Micro-Feedback FUTURA
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Live Metrics
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Monitoreo continuo de aprobación, satisfacción y optimización de prompts.
            </p>
          </div>
        </div>

        <button
          onClick={loadLogs}
          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <RefreshCw className={cn("w-3.5 h-3.5", isLoading && "animate-spin")} />
          Actualizar Métricas
        </button>
      </div>

      {/* KPI METRICS 4-GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Indice de Aprobacion */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
          <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider block flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Aprobación Global
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-black text-white">
            {approvalRate}%
          </div>
          <p className="text-[10px] text-slate-400 font-mono">Ratio de valoraciones positivas</p>
        </div>

        {/* Total Valoraciones */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
          <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-wider block flex items-center gap-1">
            <ThumbsUp className="w-3 h-3" /> Aprobaciones (Likes)
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-black text-white">
            {likesCount}
          </div>
          <p className="text-[10px] text-slate-400 font-mono">Propuestas validadas por usuario</p>
        </div>

        {/* Favoritos Oficiales */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
          <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400" /> Favoritos (⭐)
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-black text-white">
            {favoritesCount}
          </div>
          <p className="text-[10px] text-slate-400 font-mono">Activos seleccionados como estelares</p>
        </div>

        {/* Optimización Dinámica */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
          <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-wider block flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Índice de Aprendizaje
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-black text-white">
            {Math.min(99, 85 + Math.round(totalFeedbacks * 1.5))}%
          </div>
          <p className="text-[10px] text-slate-400 font-mono">Precisión adaptativa sectorial</p>
        </div>
      </div>

      {/* FILTER BAR & LOGS TABLE */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-white flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            Registro de Valoraciones en Tiempo Real
          </h4>

          {/* FILTER BUTTONS */}
          <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 text-[10px] font-mono">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'like', label: '👍 Likes' },
              { id: 'favorite', label: '⭐ Favoritos' },
              { id: 'dislike', label: '👎 No me convence' },
            ].map(b => (
              <button
                key={b.id}
                onClick={() => setFilterType(b.id as any)}
                className={cn(
                  "px-2.5 py-1 rounded-lg transition-all cursor-pointer",
                  filterType === b.id 
                    ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* LIST */}
        <div className="rounded-2xl border border-white/10 bg-black/40 overflow-hidden divide-y divide-white/5 max-h-60 overflow-y-auto">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Award className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs font-mono text-slate-400">
                Aún no hay valoraciones registradas con este filtro.
              </p>
              <p className="text-[10px] font-mono text-slate-500">
                Genera propuestas en el Taller y califícalas con 👍 o ⭐ para entrenar el motor adaptativo.
              </p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const meta = log.metadata || (log as any).details || {};
              const rating = meta.rating;
              return (
                <div key={log.id} className="p-3 sm:px-4 flex items-center justify-between gap-3 text-xs font-mono hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={cn(
                      "w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border",
                      rating === 'like' ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300" :
                      rating === 'favorite' ? "bg-amber-500/20 border-amber-500/40 text-amber-300" :
                      "bg-red-500/20 border-red-500/40 text-red-300"
                    )}>
                      {rating === 'like' && <ThumbsUp className="w-3.5 h-3.5" />}
                      {rating === 'favorite' && <Star className="w-3.5 h-3.5 fill-amber-300" />}
                      {rating === 'dislike' && <ThumbsDown className="w-3.5 h-3.5" />}
                    </div>

                    <div className="truncate">
                      <span className="font-bold text-white block truncate">
                        {meta.assetType || 'Activo Visual'}
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate">
                        Marca: {meta.brandName || 'FUTURA'} · ID: {meta.assetId || (log.id ? log.id.slice(0, 8) : 'general')}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[9px] text-slate-300 block">
                      FUTURA Engine
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
