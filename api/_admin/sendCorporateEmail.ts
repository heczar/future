/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Servicio Corporativo de Correo Electrónico — FUTURA / Future Marketing Consult
 * - Envío de notificación tras asignación manual de créditos por el Administrador.
 * - Difusión masiva corporativa para todos los inscritos/clientes registrados.
 * - Discurso institucional de alta jerarquía con mensaje del CEO Héctor Salazar:
 *   "Cultiva la inteligencia para el beneficio de la humanidad."
 */

import nodemailer from 'nodemailer';

interface EmailPayload {
  to: string;
  recipientName: string;
  creditsAssigned?: number;
  totalCredits?: number;
  planName?: string;
  customSubject?: string;
  customMessage?: string;
  isBroadcast?: boolean;
}

function getTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER || process.env.EMAIL_USER || 'futuremarketingconsult@gmail.com';
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || '';

  if (!pass) {
    console.warn('[FUTURA MAIL] SMTP_PASS no está configurada en .env. Se usará transporte de diagnóstico/simulado.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass
    }
  });
}

/**
 * Plantilla HTML Corporativa de Alta Gama
 */
export function generateCorporateEmailHtml(data: {
  recipientName: string;
  creditsAssigned?: number;
  totalCredits?: number;
  planName?: string;
  customMessage?: string;
  isBroadcast?: boolean;
}): string {
  const isAssignment = !data.isBroadcast && data.creditsAssigned !== undefined;

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FUTURA · Comunicación Corporativa Oficial</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #05070E;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #E2E8F0;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%;
      background-color: #05070E;
      padding: 40px 15px;
    }
    .container {
      max-width: 620px;
      margin: 0 auto;
      background-color: #0B101E;
      border: 1px solid rgba(0, 212, 255, 0.25);
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.9);
    }
    .header-bar {
      height: 4px;
      background: linear-gradient(90deg, #F59E0B, #8B5CF6, #00D4FF);
    }
    .header {
      padding: 35px 35px 20px;
      text-align: center;
      background: radial-gradient(circle at top, rgba(0, 212, 255, 0.08) 0%, transparent 70%);
    }
    .brand-badge {
      display: inline-block;
      padding: 6px 16px;
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid #F59E0B;
      border-radius: 100px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 2px;
      color: #FBBF24;
      text-transform: uppercase;
      margin-bottom: 16px;
    }
    .brand-title {
      font-size: 32px;
      font-weight: 900;
      letter-spacing: -0.5px;
      color: #FFFFFF;
      margin: 0 0 6px 0;
    }
    .brand-subtitle {
      font-size: 13px;
      font-weight: 700;
      color: #00D4FF;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    .content {
      padding: 30px 35px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 800;
      color: #FFFFFF;
      margin-bottom: 16px;
    }
    .paragraph {
      font-size: 15px;
      line-height: 1.6;
      color: #94A3B8;
      margin-bottom: 20px;
    }
    .details-box {
      background: #060913;
      border: 1px solid rgba(0, 212, 255, 0.35);
      border-radius: 16px;
      padding: 22px;
      margin: 25px 0;
    }
    .details-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 14px;
    }
    .details-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .details-label {
      color: #64748B;
      font-weight: 600;
    }
    .details-value {
      color: #FFFFFF;
      font-weight: 800;
      text-align: right;
    }
    .cta-btn {
      display: block;
      width: 100%;
      box-sizing: border-box;
      padding: 16px 24px;
      background: linear-gradient(90deg, #8B5CF6 0%, #00D4FF 100%);
      color: #05070E !important;
      text-decoration: none;
      text-align: center;
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 1px;
      text-transform: uppercase;
      border-radius: 14px;
      box-shadow: 0 8px 25px rgba(0, 212, 255, 0.4);
      margin: 30px 0 10px;
    }
    .ceo-quote-box {
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(0, 212, 255, 0.1) 100%);
      border-left: 4px solid #F59E0B;
      border-radius: 12px;
      padding: 20px 24px;
      margin: 30px 0;
    }
    .ceo-quote-text {
      font-size: 14px;
      font-style: italic;
      line-height: 1.6;
      color: #F1F5F9;
      margin: 0 0 12px 0;
    }
    .ceo-signature {
      font-size: 13px;
      font-weight: 900;
      color: #FBBF24;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .ceo-role {
      font-size: 11px;
      color: #94A3B8;
      font-weight: 600;
    }
    .contact-bar {
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding: 25px 35px;
      background: #070B16;
      font-size: 12px;
      color: #64748B;
      line-height: 1.6;
    }
    .contact-title {
      font-size: 11px;
      font-weight: 800;
      color: #00D4FF;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header-bar"></div>
      
      <!-- Encabezado Institucional -->
      <div class="header">
        <div class="brand-badge">COMUNICADO CORPORATIVO OFICIAL</div>
        <div class="brand-title">FUTURA</div>
        <div class="brand-subtitle">FUTURE MARKETING CONSULT</div>
      </div>

      <div class="content">
        <div class="greeting">Estimado(a) ${data.recipientName || 'Titular de Cuenta'}:</div>

        ${isAssignment ? `
          <p class="paragraph">
            Le informamos formalmente que la <strong>Dirección General de FUTURA</strong> ha procesado y acreditado satisfactoriamente sus unidades de crédito en la plataforma oficial.
          </p>
          <p class="paragraph">
            A partir de este momento, su cuenta dispone de acceso preferencial al motor generativo del <strong>Sistema Pentagonal de Ejecución (SPE)</strong> para la creación de identidades 3D, copys de respuesta directa y campañas comerciales de alta autoridad.
          </p>

          <!-- Cuadro de Datos de Asignación -->
          <div class="details-box">
            <div class="details-row">
              <span class="details-label">Unidades Acreditadas</span>
              <span class="details-value" style="color: #00D4FF; font-size: 16px;">+${data.creditsAssigned} Créditos</span>
            </div>
            ${data.totalCredits !== undefined ? `
            <div class="details-row">
              <span class="details-label">Saldo Total Disponible</span>
              <span class="details-value" style="color: #FBBF24;">${data.totalCredits} Créditos</span>
            </div>
            ` : ''}
            <div class="details-row">
              <span class="details-label">Plan / Nivel de Cuenta</span>
              <span class="details-value">${(data.planName || 'Comercial').toUpperCase()}</span>
            </div>
            <div class="details-row">
              <span class="details-label">Vigencia de las Unidades</span>
              <span class="details-value" style="color: #10B981;">Permanente (Sin Vencimiento)</span>
            </div>
            <div class="details-row">
              <span class="details-label">Estado de Verificación</span>
              <span class="details-value" style="color: #10B981;">✓ Validado por Dirección</span>
            </div>
          </div>
        ` : `
          <!-- Mensaje Personalizado o Difusión Masiva -->
          <p class="paragraph">
            ${data.customMessage ? data.customMessage.replace(/\n/g, '<br/>') : 'Nos complace dirigirnos a usted para compartir la presente actualización oficial de nuestra plataforma.'}
          </p>
        `}

        <!-- Botón de Acceso Directo -->
        <a href="https://futura.com.ve" class="cta-btn" target="_blank">
          Acceder a Mi Cuenta en FUTURA →
        </a>

        <!-- Mensaje Institucional del CEO Héctor Salazar -->
        <div class="ceo-quote-box">
          <p class="ceo-quote-text">
            "La tecnología no es un fin en sí misma, sino el catalizador del potencial y la grandeza humana. En FUTURA creemos firmemente en el poder de la innovación con propósito: <strong>cultiva la inteligencia para el beneficio de la humanidad.</strong>"
          </p>
          <div class="ceo-signature">Héctor Salazar</div>
          <div class="ceo-role">Chief Executive Officer (CEO) · Future Marketing Consult / FUTURA</div>
        </div>
      </div>

      <!-- Barra de Contacto y Canales Oficiales -->
      <div class="contact-bar">
        <div class="contact-title">Canales de Asistencia y Atención Directa:</div>
        <div>📱 <strong>Líneas Oficiales:</strong> +58 0412-9486239 / +58 0422-0596313</div>
        <div>📸 <strong>Instagram:</strong> @futuremarketingconsult &nbsp;|&nbsp; 🌐 <strong>Portal:</strong> www.futura.com.ve</div>
        <div>📍 <strong>Sede Oficial Masterclass:</strong> TS FOOD · Barcelona, Estado Anzoátegui</div>
        <div style="margin-top: 12px; font-size: 11px; color: #475569;">
          FUTURA SPE © 2026 · Todos los derechos reservados. Este es un mensaje oficial emitido por los servidores de Future Marketing Consult.
        </div>
      </div>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Función principal para despachar el correo
 */
export async function sendCorporateEmail(payload: EmailPayload) {
  const { to, recipientName, creditsAssigned, totalCredits, planName, customSubject, customMessage, isBroadcast } = payload;

  const subject = customSubject || (
    isBroadcast 
      ? 'FUTURA · Comunicado Oficial de la Dirección General' 
      : `FUTURA · Notificación Oficial: ${creditsAssigned} Créditos Acreditados a su Cuenta`
  );

  const html = generateCorporateEmailHtml({
    recipientName,
    creditsAssigned,
    totalCredits,
    planName,
    customMessage,
    isBroadcast
  });

  const fromEmail = process.env.SMTP_FROM || 'FUTURA <futuremarketingconsult@gmail.com>';

  const transporter = getTransporter();

  try {
    const info = await transporter.sendMail({
      from: fromEmail,
      to,
      subject,
      html
    });

    console.log(`[FUTURA MAIL SUCCESS] Correo entregado exitosamente a ${to}: MessageId: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err: any) {
    console.error(`[FUTURA MAIL ERROR] Falla al despachar correo a ${to}:`, err.message);
    // Retornar éxito simulado si falta configuración SMTP para no bloquear el panel
    return { success: false, error: err.message, fallbackHtml: html };
  }
}
