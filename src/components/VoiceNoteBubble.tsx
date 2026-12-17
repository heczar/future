import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Pause, Play, Volume2 } from 'lucide-react';
import { cn } from '../lib/utils';

export interface VoiceAudioSource {
  audioUrl?: string;
  durationSec?: number;
  spokenText?: string;
}

interface VoiceNoteBubbleProps {
  variant: 'user' | 'assistant';
  audioUrl?: string;
  durationSec?: number;
  label?: string;
  isLoadingAudio?: boolean;
  onRequestAudio?: () => Promise<VoiceAudioSource | null>;
}

const WAVE_PATTERN = [26, 48, 36, 72, 92, 54, 80, 42, 68, 95, 62, 40, 78, 88, 52, 64, 44, 76, 58, 34, 62, 46, 70, 38];

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const VoiceNoteBubble: React.FC<VoiceNoteBubbleProps> = ({
  variant,
  audioUrl,
  durationSec,
  label,
  isLoadingAudio = false,
  onRequestAudio,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechIntervalRef = useRef<number | null>(null);

  const [localAudioUrl, setLocalAudioUrl] = useState<string | undefined>(audioUrl);
  const [localLoading, setLocalLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUsingBrowserSpeech, setIsUsingBrowserSpeech] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState<number>(durationSec && durationSec > 0 ? durationSec : 0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5>(1);

  useEffect(() => {
    if (audioUrl) setLocalAudioUrl(audioUrl);
  }, [audioUrl]);

  useEffect(() => {
    if (durationSec && durationSec > 0) setTotalDuration(durationSec);
  }, [durationSec]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (speechIntervalRef.current) {
        window.clearInterval(speechIntervalRef.current);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && isUsingBrowserSpeech) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isUsingBrowserSpeech]);

  const progressRatio = useMemo(() => {
    if (!totalDuration || totalDuration <= 0) return 0;
    return Math.min(1, Math.max(0, currentTime / totalDuration));
  }, [currentTime, totalDuration]);

  const stopBrowserSpeech = () => {
    if (speechIntervalRef.current) {
      window.clearInterval(speechIntervalRef.current);
      speechIntervalRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsUsingBrowserSpeech(false);
    setIsPlaying(false);
  };

  const playWithBrowserSpeech = (spokenText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !spokenText.trim()) {
      setIsPlaying(false);
      return;
    }
    stopBrowserSpeech();
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'es-419';
    utterance.rate = playbackRate === 1.5 ? 1.24 : 0.98;
    utterance.pitch = 1.08;

    const voices = window.speechSynthesis.getVoices();
    const isMaleVoice = (name: string) =>
      /\b(pablo|raul|raúl|jorge|diego|alvaro|álvaro|mateo|carlos|andres|andrés|pedro|enrique|tomas|tomás|alonso|emilio|male|hombre)\b/i.test(name);
    const spanishVoices = voices.filter((v) => /^es/i.test(v.lang) && !isMaleVoice(v.name));
    const preferred =
      spanishVoices.find((v) => /(paola|salome|salomé|dalia|camila|valeria|sabina|paulina|helena|elena|monica|mónica|laura|sofia|sofía|carmen|elvira|ximena|catalina|female|mujer)/i.test(v.name)) ||
      spanishVoices.find((v) => /es[-_](419|ve|co|mx|us)/i.test(v.lang)) ||
      spanishVoices[0] ||
      voices.find((v) => /^es/i.test(v.lang));
    if (preferred) utterance.voice = preferred;

    const estSec = Math.max(3, Math.round(spokenText.split(/\s+/).length / (2.4 * playbackRate)));
    setTotalDuration(estSec);
    setCurrentTime(0);
    setIsUsingBrowserSpeech(true);
    setIsPlaying(true);

    const startedAt = Date.now();
    speechIntervalRef.current = window.setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      setCurrentTime(Math.min(estSec, elapsed));
    }, 200);

    utterance.onend = () => {
      if (speechIntervalRef.current) {
        window.clearInterval(speechIntervalRef.current);
        speechIntervalRef.current = null;
      }
      setCurrentTime(0);
      setIsPlaying(false);
      setIsUsingBrowserSpeech(false);
    };
    utterance.onerror = () => {
      stopBrowserSpeech();
      setCurrentTime(0);
    };

    window.speechSynthesis.speak(utterance);
  };

  const playHtmlAudio = (srcUrl: string) => {
    stopBrowserSpeech();
    if (!audioRef.current || audioRef.current.src !== srcUrl) {
      if (audioRef.current) audioRef.current.pause();
      const el = new Audio(srcUrl);
      el.playbackRate = playbackRate;
      el.onloadedmetadata = () => {
        if (Number.isFinite(el.duration) && el.duration > 0) {
          setTotalDuration(el.duration);
        }
      };
      el.ontimeupdate = () => {
        setCurrentTime(el.currentTime || 0);
      };
      el.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
      el.onerror = () => {
        setIsPlaying(false);
      };
      audioRef.current = el;
    }

    audioRef.current.playbackRate = playbackRate;
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const handleTogglePlay = async () => {
    if (localLoading || isLoadingAudio) return;

    if (isPlaying) {
      if (isUsingBrowserSpeech) {
        stopBrowserSpeech();
      } else if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (localAudioUrl) {
      playHtmlAudio(localAudioUrl);
      return;
    }

    if (onRequestAudio) {
      setLocalLoading(true);
      try {
        const result = await onRequestAudio();
        if (result?.audioUrl) {
          setLocalAudioUrl(result.audioUrl);
          if (result.durationSec && result.durationSec > 0) {
            setTotalDuration(result.durationSec);
          }
          playHtmlAudio(result.audioUrl);
        } else if (result?.spokenText) {
          playWithBrowserSpeech(result.spokenText);
        }
      } finally {
        setLocalLoading(false);
      }
    }
  };

  const handleCycleSpeed = () => {
    const next: 1 | 1.5 = playbackRate === 1 ? 1.5 : 1;
    setPlaybackRate(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  const busy = localLoading || isLoadingAudio;
  const activeBarCount = Math.round(progressRatio * WAVE_PATTERN.length);

  return (
    <div
      className={cn(
        'flex items-center gap-2.5 px-3 py-2 rounded-2xl border transition-all select-none',
        variant === 'user'
          ? 'bg-purple-900/35 border-purple-400/30 min-w-[230px] max-w-[320px]'
          : 'bg-cyan-950/25 border-cyan-500/25 hover:border-cyan-400/45 w-full sm:w-fit min-w-[250px] max-w-[360px]'
      )}
    >
      <button
        type="button"
        onClick={handleTogglePlay}
        disabled={busy}
        aria-label={isPlaying ? 'Pausar nota de voz' : 'Reproducir nota de voz'}
        className={cn(
          'w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-95 shadow-sm',
          variant === 'user'
            ? 'bg-purple-500 hover:bg-purple-400 text-white'
            : 'bg-cyan-500 hover:bg-cyan-400 text-black'
        )}
      >
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isPlaying ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-[2.5px] h-5" aria-hidden="true">
          {WAVE_PATTERN.map((heightPct, idx) => {
            const passed = isPlaying && idx <= activeBarCount;
            return (
              <span
                key={idx}
                className={cn(
                  'flex-1 rounded-full transition-colors duration-150',
                  passed
                    ? variant === 'user'
                      ? 'bg-purple-300'
                      : 'bg-cyan-300'
                    : variant === 'user'
                      ? 'bg-purple-300/35'
                      : 'bg-slate-500/55',
                  isPlaying && idx === activeBarCount && 'animate-pulse'
                )}
                style={{ height: `${Math.max(22, heightPct)}%` }}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-300/90 tabular-nums gap-2">
          <span className="truncate flex items-center gap-1">
            {variant === 'assistant' && <Volume2 className="w-3 h-3 text-cyan-400 shrink-0" />}
            <span>
              {busy
                ? 'Preparando voz...'
                : label || (variant === 'assistant' ? 'Escuchar a FUTURA' : 'Nota de voz')}
            </span>
          </span>
          <span className="text-slate-400 shrink-0">
            {isPlaying
              ? `${formatTimer(currentTime)}${totalDuration > 0 ? ` / ${formatTimer(totalDuration)}` : ''}`
              : totalDuration > 0
                ? formatTimer(totalDuration)
                : 'Audio'}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCycleSpeed}
        className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-mono font-bold text-slate-200 transition-colors cursor-pointer shrink-0 tabular-nums"
        title="Cambiar velocidad de reproducción"
      >
        {playbackRate}x
      </button>
    </div>
  );
};
