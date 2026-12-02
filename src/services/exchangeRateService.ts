/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * exchangeRateService.ts
 * Servicio oficial para obtener la tasa de cambio en Bolívares referenciada al mercado Binance USDT (P2P).
 */

import { useState, useEffect } from 'react';

let cachedRate: number = 940.0;
let lastFetchTime = 0;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos

export async function fetchBinanceUsdtRate(): Promise<number> {
  const now = Date.now();
  if (now - lastFetchTime < CACHE_TTL_MS && cachedRate > 0) {
    return cachedRate;
  }

  try {
    const res = await fetch('https://ve.dolarapi.com/v1/dolares/paralelo', {
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.promedio === 'number' && data.promedio > 0) {
        cachedRate = Math.round(data.promedio * 100) / 100;
        lastFetchTime = now;
        return cachedRate;
      }
    }
  } catch (err) {
    console.warn('No se pudo obtener la tasa en vivo de Binance USDT, usando tasa de respaldo:', err);
  }

  return cachedRate;
}

export function useBinanceUsdtRate(defaultRate: number = 940.0) {
  const [rate, setRate] = useState<number>(cachedRate || defaultRate);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    fetchBinanceUsdtRate().then((liveRate) => {
      if (isMounted) {
        setRate(liveRate);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const calculateBs = (usdAmount: number): string => {
    const total = usdAmount * rate;
    return total.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return { rate, loading, calculateBs };
}
