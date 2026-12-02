/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUTURA Local Cache & Draft Manager
 * Proporciona persistencia ligera, segura y con tiempo de expiración
 * para autoguardado de proyectos y recuperación de sesión.
 */

export interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresInMs?: number;
}

class LocalCacheManager {
  private prefix = 'futura_cache_';

  /**
   * Guarda un elemento en el almacenamiento local con timestamp y TTL opcional.
   */
  set<T>(key: string, data: T, expiresInMinutes: number = 1440): boolean {
    try {
      const item: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiresInMs: expiresInMinutes * 60 * 1000
      };
      localStorage.setItem(this.prefix + key, JSON.stringify(item));
      return true;
    } catch (err) {
      console.warn('[CacheManager] Error saving to localStorage:', err);
      return false;
    }
  }

  /**
   * Recupera un elemento del almacenamiento local validando su vigencia.
   */
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      if (!raw) return null;

      const item: CacheItem<T> = JSON.parse(raw);
      if (item.expiresInMs && Date.now() - item.timestamp > item.expiresInMs) {
        this.remove(key);
        return null;
      }

      return item.data;
    } catch (err) {
      console.warn('[CacheManager] Error parsing cached item:', err);
      return null;
    }
  }

  /**
   * Guarda un elemento sensible con ofuscación / cifrado ligero para proteger credenciales o tokens en clientes compartidos.
   */
  setSecure<T>(key: string, data: T, expiresInMinutes: number = 1440): boolean {
    try {
      const serialized = JSON.stringify(data);
      // Reversible obfuscation using XOR and base64 with system salt
      const salt = 'FUTURA_SYS_SALT_2026';
      let xor = '';
      for (let i = 0; i < serialized.length; i++) {
        xor += String.fromCharCode(serialized.charCodeAt(i) ^ salt.charCodeAt(i % salt.length));
      }
      const encoded = btoa(unescape(encodeURIComponent(xor)));
      return this.set<string>(`_sec_${key}`, encoded, expiresInMinutes);
    } catch (err) {
      console.warn('[CacheManager] Error encrypting secure item:', err);
      return false;
    }
  }

  /**
   * Recupera un elemento sensible descifrándolo.
   */
  getSecure<T>(key: string): T | null {
    try {
      const encoded = this.get<string>(`_sec_${key}`);
      if (!encoded) return null;

      const salt = 'FUTURA_SYS_SALT_2026';
      const decodedStr = decodeURIComponent(escape(atob(encoded)));
      let xor = '';
      for (let i = 0; i < decodedStr.length; i++) {
        xor += String.fromCharCode(decodedStr.charCodeAt(i) ^ salt.charCodeAt(i % salt.length));
      }
      return JSON.parse(xor) as T;
    } catch (err) {
      console.warn('[CacheManager] Error decrypting secure item:', err);
      return null;
    }
  }

  /**
   * Elimina un elemento del caché.
   */
  remove(key: string): void {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (err) {
      console.warn('[CacheManager] Error removing cached item:', err);
    }
  }

  /**
   * Limpia todos los elementos guardados por FUTURA.
   */
  clearAll(): void {
    try {
      const keys = Object.keys(localStorage);
      for (const k of keys) {
        if (k.startsWith(this.prefix)) {
          localStorage.removeItem(k);
        }
      }
    } catch (err) {
      console.warn('[CacheManager] Error clearing cache:', err);
    }
  }
}

export const localCache = new LocalCacheManager();
export default localCache;
