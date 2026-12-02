import React, { useEffect, useRef, useState } from 'react';
import { composeLogoLayers, LogoSpot, LogoBox, LogoSize } from '../utils/logoLayers';

interface Props {
  baseUrl: string;
  logoUrl?: string;
  onApply: (url: string) => void;
}

const SPOTS: { id: LogoSpot; label: string }[] = [
  { id: 'none', label: 'Sin logo (limpio)' },
  { id: 'top-center', label: 'Arriba centro' },
  { id: 'top-left', label: 'Arriba izq.' },
  { id: 'top-right', label: 'Arriba der.' },
  { id: 'bottom-center', label: 'Abajo centro' },
];
const BOXES: { id: LogoBox; label: string }[] = [
  { id: 'none', label: 'Sin fondo' },
  { id: 'white', label: 'Recuadro blanco' },
  { id: 'black', label: 'Recuadro negro' },
  { id: 'glass', label: 'Cristal' },
];
const SIZES: LogoSize[] = ['S', 'M', 'L'];

const chip = (active: boolean) =>
  `px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-all ${
    active ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-200' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
  }`;

const readFile = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error('No se pudo leer el archivo'));
    r.readAsDataURL(f);
  });

/** Micro-estudio de logo: el cliente decide posición, fondo, tamaño, co-marca y patrocinantes. Sin tokens. */
export const LogoPlacementPanel: React.FC<Props> = ({ baseUrl, logoUrl, onApply }) => {
  const [position, setPosition] = useState<LogoSpot>('none');
  const [container, setContainer] = useState<LogoBox>('none');
  const [size, setSize] = useState<LogoSize>('S');
  const [removeBg, setRemoveBg] = useState(true);
  const [coBrand, setCoBrand] = useState<string | undefined>();
  const [sponsors, setSponsors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const first = useRef(true);
  const reqId = useRef(0);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const id = ++reqId.current;
    setBusy(true);
    setError('');
    composeLogoLayers(baseUrl, logoUrl, { position, container, size, removeBg, sponsors, coBrandLogo: coBrand })
      .then(url => { if (id === reqId.current) onApply(url); })
      .catch(() => { if (id === reqId.current) setError('No se pudo aplicar el logo. Verifica que la imagen siga disponible.'); })
      .finally(() => { if (id === reqId.current) setBusy(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, container, size, removeBg, coBrand, sponsors]);

  const addFile = async (e: React.ChangeEvent<HTMLInputElement>, kind: 'co' | 'sponsor') => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f || !f.type.startsWith('image/')) return;
    const data = await readFile(f);
    if (kind === 'co') setCoBrand(data);
    else setSponsors(s => [...s, data].slice(0, 5));
  };

  return (
    <div className="mt-3 p-3 rounded-xl bg-white/5 border border-white/10 text-left space-y-2.5">
      <p className="text-xs font-bold text-white">🎯 Tu logo: tú decides</p>
      {!logoUrl && position !== 'none' && (
        <p className="text-[10px] text-amber-300">Aún no tienes un logo guardado en esta marca.</p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {SPOTS.map(s => <button key={s.id} className={chip(position === s.id)} onClick={() => setPosition(s.id)}>{s.label}</button>)}
      </div>
      {position !== 'none' && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {BOXES.map(b => <button key={b.id} className={chip(container === b.id)} onClick={() => setContainer(b.id)}>{b.label}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-slate-400">Tamaño</span>
            {SIZES.map(s => <button key={s} className={chip(size === s)} onClick={() => setSize(s)}>{s}</button>)}
            <label className="flex items-center gap-1 text-[10px] text-slate-300 ml-2 cursor-pointer">
              <input type="checkbox" checked={removeBg} onChange={e => setRemoveBg(e.target.checked)} /> Quitar fondo del logo
            </label>
          </div>
        </>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <label className={chip(!!coBrand)}>
          {coBrand ? '✓ Segunda marca' : '+ Segunda marca (co-branding)'}
          <input type="file" accept="image/*" className="hidden" onChange={e => addFile(e, 'co')} />
        </label>
        <label className={chip(sponsors.length > 0)}>
          + Patrocinante ({sponsors.length}/5)
          <input type="file" accept="image/*" className="hidden" onChange={e => addFile(e, 'sponsor')} />
        </label>
        {(coBrand || sponsors.length > 0) && (
          <button className={chip(false)} onClick={() => { setCoBrand(undefined); setSponsors([]); }}>Quitar</button>
        )}
        {busy && <span className="text-[10px] text-cyan-300">Aplicando…</span>}
      </div>
      {error && <p className="text-[10px] text-red-300">{error}</p>}
    </div>
  );
};

export default LogoPlacementPanel;
