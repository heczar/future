/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface LogoProposalItem {
  id: string;
  name: string;
  imageUrl: string;
}

/**
 * Carga una imagen de forma segura y devuelve un HTMLImageElement
 */
function loadImageAsync(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      // Intento secundario sin crossOrigin si falla CORS
      const fallback = new Image();
      fallback.onload = () => resolve(fallback);
      fallback.onerror = (e) => reject(e);
      fallback.src = url;
    };
    img.src = url;
  });
}

/**
 * Genera una plantilla gráfica 2x2 comparativa de los 4 logos,
 * descarga la imagen compuesta y abre WhatsApp con el mensaje preformateado.
 */
export async function shareLogosComparisonOnWhatsApp(
  brandName: string,
  proposals: LogoProposalItem[]
): Promise<void> {
  const cleanBrand = (brandName || 'Mi Marca').trim();
  const items = proposals.slice(0, 4);

  if (items.length === 0) {
    alert("No hay propuestas de logotipo disponibles para compartir.");
    return;
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = 1080;
  const height = 1080;
  canvas.width = width;
  canvas.height = height;

  // 1. Fondo oscuro profesional
  ctx.fillStyle = '#07080B';
  ctx.fillRect(0, 0, width, height);

  // 2. Marco perimetral con gradiente
  const borderGrad = ctx.createLinearGradient(0, 0, width, height);
  borderGrad.addColorStop(0, '#8B5CF6');
  borderGrad.addColorStop(0.5, '#3B82F6');
  borderGrad.addColorStop(1, '#06B6D4');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  // 3. Encabezado
  ctx.fillStyle = '#94A3B8';
  ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FUTURA IA • COMPARATIVA OFICIAL DE IDENTIDAD', width / 2, 60);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`¿Cuál opción te gusta más para ${cleanBrand.toUpperCase()}?`, width / 2, 105);

  ctx.fillStyle = '#A78BFA';
  ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Vota por tu favorita respondiendo: 1, 2, 3 o 4', width / 2, 135);

  // 4. Cargar imágenes de las propuestas
  const loadedImages: (HTMLImageElement | null)[] = await Promise.all(
    items.map(async (item) => {
      try {
        return await loadImageAsync(item.imageUrl);
      } catch (err) {
        console.warn("No se pudo cargar la imagen para el compositor de WhatsApp:", item.imageUrl, err);
        return null;
      }
    })
  );

  // 5. Dibujar cuadrícula 2x2
  const paddingX = 60;
  const startY = 170;
  const boxW = 440;
  const boxH = 370;
  const gapX = 80;
  const gapY = 40;

  const positions = [
    { x: paddingX, y: startY, label: 'OPCIÓN 1' },
    { x: paddingX + boxW + gapX, y: startY, label: 'OPCIÓN 2' },
    { x: paddingX, y: startY + boxH + gapY, label: 'OPCIÓN 3' },
    { x: paddingX + boxW + gapX, y: startY + boxH + gapY, label: 'OPCIÓN 4' },
  ];

  positions.forEach((pos, idx) => {
    // Fondo de cada tarjeta (tarjeta clara para que los logos transparentes resalten)
    ctx.fillStyle = '#13151D';
    ctx.strokeStyle = '#272B3B';
    ctx.lineWidth = 2;

    // Rectángulo redondeado
    const r = 16;
    ctx.beginPath();
    ctx.moveTo(pos.x + r, pos.y);
    ctx.lineTo(pos.x + boxW - r, pos.y);
    ctx.quadraticCurveTo(pos.x + boxW, pos.y, pos.x + boxW, pos.y + r);
    ctx.lineTo(pos.x + boxW, pos.y + boxH - r);
    ctx.quadraticCurveTo(pos.x + boxW, pos.y + boxH, pos.x + boxW - r, pos.y + boxH);
    ctx.lineTo(pos.x + r, pos.y + boxH);
    ctx.quadraticCurveTo(pos.x, pos.y + boxH, pos.x, pos.y + boxH - r);
    ctx.lineTo(pos.x, pos.y + r);
    ctx.quadraticCurveTo(pos.x, pos.y, pos.x + r, pos.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Placa de Opción (Badge #1, #2, #3, #4)
    ctx.fillStyle = idx === 0 ? '#8B5CF6' : idx === 1 ? '#3B82F6' : idx === 2 ? '#06B6D4' : '#EC4899';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(pos.x + 16, pos.y + 16, 120, 32, 8) : ctx.rect(pos.x + 16, pos.y + 16, 120, 32);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pos.label, pos.x + 76, pos.y + 37);

    // Dibujar el logo centrado dentro de la tarjeta
    const img = loadedImages[idx];
    if (img) {
      const maxImgW = boxW - 60;
      const maxImgH = boxH - 90;
      const aspect = img.width / img.height;
      let drawW = maxImgW;
      let drawH = maxImgW / aspect;

      if (drawH > maxImgH) {
        drawH = maxImgH;
        drawW = maxImgH * aspect;
      }

      const drawX = pos.x + (boxW - drawW) / 2;
      const drawY = pos.y + 60 + (maxImgH - drawH) / 2;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } else {
      ctx.fillStyle = '#64748B';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(items[idx]?.name || 'Propuesta de Logo', pos.x + boxW / 2, pos.y + boxH / 2);
    }
  });

  // 6. Pie de página
  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Diseñado con Inteligencia Artificial en https://futura.com.ve', width / 2, height - 35);

  // 7. Descargar la imagen automáticamente para que el usuario la adjunte en WhatsApp
  try {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `comparativa-logos-${cleanBrand.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.warn("No se pudo descargar la imagen comparativa automáticamente:", err);
  }

  // 8. Mensaje predeterminado de WhatsApp
  const shareText = `¡Hola! 👋 Estoy eligiendo el logotipo oficial para mi marca *${cleanBrand}* y quiero tu opinión sincera.\n\n¿Cuál de las 4 opciones te gusta más? 🤔\n\n1️⃣ Opción 1\n2️⃣ Opción 2\n3️⃣ Opción 3\n4️⃣ Opción 4\n\n*(Te acabo de descargar la imagen comparativa para que la veas)*\n\nDiseñado con Inteligencia Artificial en https://futura.com.ve`;

  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
  window.open(waUrl, '_blank');
}
