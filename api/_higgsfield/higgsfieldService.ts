/**
 * higgsfieldService.ts
 * Motor Oficial de Video y Generación de Imagen Hiperrealista de FUTURA 3.0
 * Alimentado por Higgsfield AI (Soul V2 + LTX Video + Kling Video)
 */

interface SoulV2ImageOptions {
  prompt: string;
  aspectRatio?: '9:16' | '16:9' | '1:1' | '4:3';
  resolution?: '720p' | '1080p';
  enhancePrompt?: boolean;
}

interface VideoGenerationOptions {
  imageUrl?: string;
  prompt: string;
  duration?: 6 | 8 | 10;
  model?: 'ltx-fast' | 'seedance' | 'kling';
}

export class HiggsfieldService {
  private apiKey: string;
  private baseUrl = 'https://api.higgsfield.ai';

  constructor() {
    this.apiKey = (process.env.HIGGSFIELD_API_KEY || '').trim();
  }

  private getHeaders() {
    return {
      'Authorization': `Key ${this.apiKey}`,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Genera un Key Visual Publicitario Maestro con Soul V2 (Especializado en consistencia de personajes)
   */
  public async generateSoulV2Image(options: SoulV2ImageOptions): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
    try {
      if (!this.apiKey) {
        return { success: false, error: 'HIGGSFIELD_API_KEY no configurada' };
      }

      console.log('[HIGGSFIELD] 🎨 Generando Key Visual con Soul V2...');
      const res = await fetch(`${this.baseUrl}/higgsfield-ai/soul/v2/standard`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          prompt: options.prompt,
          aspect_ratio: options.aspectRatio || '9:16',
          resolution: options.resolution || '1080p',
          enhance_prompt: options.enhancePrompt ?? true
        })
      });

      const data = await res.json() as any;
      if (!res.ok || !data.request_id) {
        console.error('[HIGGSFIELD] Error iniciando Soul V2:', data);
        return { success: false, error: data.detail || 'Error al solicitar generación' };
      }

      // Polling de resolución
      const reqId = data.request_id;
      for (let i = 0; i < 30; i++) {
        await new Promise(r => setTimeout(r, 3000));
        const pollRes = await fetch(`${this.baseUrl}/requests/${reqId}/status`, {
          headers: { 'Authorization': `Key ${this.apiKey}` }
        });
        const pollData = await pollRes.json() as any;
        if (pollData.status === 'completed' && pollData.images?.[0]?.url) {
          return { success: true, imageUrl: pollData.images[0].url };
        }
        if (pollData.status === 'failed') {
          return { success: false, error: 'Generación fallida en Higgsfield' };
        }
      }

      return { success: false, error: 'Tiempo de espera agotado' };
    } catch (err: any) {
      console.error('[HIGGSFIELD ERROR]', err);
      return { success: false, error: err.message };
    }
  }

  /**
   * Genera un Video Comercial Cinematográfico a partir de Imagen o Texto (Image-to-Video)
   */
  public async generateCommercialVideo(options: VideoGenerationOptions): Promise<{ success: boolean; videoUrl?: string; error?: string }> {
    try {
      if (!this.apiKey) {
        return { success: false, error: 'HIGGSFIELD_API_KEY no configurada' };
      }

      const endpoint = options.imageUrl 
        ? `${this.baseUrl}/lightricks/ltx-2.5/image-to-video/fast`
        : `${this.baseUrl}/lightricks/ltx-2.5/text-to-video/fast`;

      const payload: any = {
        prompt: options.prompt,
        duration: options.duration || 6
      };
      if (options.imageUrl) {
        payload.image_url = options.imageUrl;
      }

      console.log(`[HIGGSFIELD] 🎬 Disparando generación de video comercial (${options.duration || 6}s)...`);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payload)
      });

      const data = await res.json() as any;
      if (!res.ok || !data.request_id) {
        console.error('[HIGGSFIELD] Error iniciando Video:', data);
        return { success: false, error: data.detail || 'Error al iniciar render de video' };
      }

      const reqId = data.request_id;
      for (let i = 0; i < 45; i++) {
        await new Promise(r => setTimeout(r, 4000));
        const pollRes = await fetch(`${this.baseUrl}/requests/${reqId}/status`, {
          headers: { 'Authorization': `Key ${this.apiKey}` }
        });
        const pollData = await pollRes.json() as any;
        if (pollData.status === 'completed' && pollData.video?.url) {
          return { success: true, videoUrl: pollData.video.url };
        }
        if (pollData.status === 'failed') {
          return { success: false, error: 'Fallo al procesar el video en Higgsfield' };
        }
      }

      return { success: false, error: 'Tiempo de espera de video agotado' };
    } catch (err: any) {
      console.error('[HIGGSFIELD VIDEO ERROR]', err);
      return { success: false, error: err.message };
    }
  }
}

export const higgsfieldService = new HiggsfieldService();
export default higgsfieldService;
