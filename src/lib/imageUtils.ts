/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Resizes and compresses an image to fit within Firestore limits.
 * Targeted for around 100-200kb per image.
 */
export async function compressImage(base64: string, maxWidth = 500, quality = 0.5): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to webp if possible, otherwise jpeg, keeping quality around 0.5 for ultra-efficiency
      // WebP supports transparency beautifully while keeping file sizes up to 10x smaller than raw PNGs!
      let result = '';
      try {
        result = canvas.toDataURL('image/webp', quality);
        if (!result.startsWith('data:image/webp')) {
          // Fallback if browser doesn't support webp
          const isPng = base64.startsWith('data:image/png');
          result = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : quality);
        }
      } catch (e) {
        const isPng = base64.startsWith('data:image/png');
        result = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : quality);
      }
      resolve(result);
    };
    img.onerror = (err) => reject(err);
  });
}

/**
 * Safely downloads an image (data URL, blob, or remote cross-origin URL)
 * Compatible with Chrome desktop app mode (--app), mobile browsers, and web.
 */
export async function safeDownloadImage(imageUrl: string, filename: string): Promise<void> {
  if (!imageUrl) return;

  const cleanFilename = (filename && filename.trim().length > 0)
    ? (/\.(png|jpe?g|svg|webp)$/i.test(filename) ? filename : `${filename}.png`)
    : "diseno_futura.png";

  try {
    // 1. Data URLs: Convertir a Blob para garantizar descarga en móviles y navegadores que bloquean data URLs largas
    if (imageUrl.startsWith('data:')) {
      try {
        const parts = imageUrl.split(',');
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/png';
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = cleanFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
        return;
      } catch (dataErr) {
        console.warn("DataURL blob conversion failed, falling back to direct anchor:", dataErr);
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = cleanFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
    }

    // 2. Blob URLs directas
    if (imageUrl.startsWith('blob:')) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = cleanFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // 3. URLs remotas (Together AI, Firebase Storage, etc.):
    // Usar nuestro proxy interno /api/download-file para evitar bloqueos CORS y forzar descarga
    const proxyUrl = `/api/download-file?url=${encodeURIComponent(imageUrl)}&filename=${encodeURIComponent(cleanFilename)}`;
    try {
      const response = await fetch(proxyUrl);
      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = cleanFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
        return;
      }
    } catch (proxyErr) {
      console.warn("Proxy download fetch failed, attempting hidden iframe download:", proxyErr);
    }

    // 4. Fallback con iframe invisible (Content-Disposition: attachment fuerza descarga sin salir de la app ni abrir pestañas)
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = proxyUrl;
    document.body.appendChild(iframe);
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 15000);

  } catch (err) {
    console.error("Error downloading image:", err);
    // Fallback final: Enlace con atributo download directo
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = cleanFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
