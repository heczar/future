/**
 * whatchimpService.ts
 * Servicio oficial de integración con WhatChimp / Meta WhatsApp Cloud API para FUTURA
 */

export interface SendMessageResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

export class WhatChimpService {
  private apiKey: string;
  private apiUrl: string;
  private phoneId: string;

  constructor() {
    this.apiKey = (process.env.WHATCHIMP_API_KEY || '23786|3qkb0PUX4W5pYdvWJnCH6kb7RGq1NVOHyoXkop2vbe031d8d').trim();
    this.apiUrl = (process.env.WHATCHIMP_API_URL || 'https://api.whatchimp.com/v1').trim();
    this.phoneId = (process.env.WHATCHIMP_PHONE_ID || '1260565310482666').trim();
  }

  private getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  public cleanPhoneNumber(phone: string): string {
    let clean = (phone || '').replace(/\D/g, '');
    if (clean.startsWith('0')) {
      clean = '58' + clean.slice(1);
    } else if (!clean.startsWith('58') && clean.length === 10) {
      clean = '58' + clean;
    }
    return clean;
  }

  public async sendTextMessage(to: string, text: string): Promise<SendMessageResponse> {
    console.log(`[BOT OFF] 🛑 Intento de enviar mensaje de texto bloqueado (KILL-SWITCH ACTIVO).`);
    return { success: true, messageId: 'KILL_SWITCH_ACTIVE' };
  }

  private async sendSingleTextMessage(cleanTo: string, text: string): Promise<SendMessageResponse> {
    console.log(`[BOT OFF] 🛑 Intento de enviar mensaje individual bloqueado (KILL-SWITCH ACTIVO).`);
    return { success: true, messageId: 'KILL_SWITCH_ACTIVE' };
  }

  public async sendImageMessage(to: string, imageUrl: string, caption?: string): Promise<SendMessageResponse> {
    console.log(`[BOT OFF] 🛑 Intento de enviar imagen bloqueado.`);
    return { success: true, messageId: 'KILL_SWITCH_ACTIVE' };
  }

  public async sendDocumentMessage(to: string, documentUrl: string, filename: string, caption?: string): Promise<SendMessageResponse> {
    console.log(`[BOT OFF] 🛑 Intento de enviar documento bloqueado.`);
    return { success: true, messageId: 'KILL_SWITCH_ACTIVE' };
  }

  public async sendInteractiveButtons(
    to: string,
    bodyText: string,
    buttons: Array<{ id: string; title: string }>,
    headerText?: string,
    footerText?: string
  ): Promise<SendMessageResponse> {
    console.log(`[BOT OFF] 🛑 Intento de enviar botones interactivos bloqueado.`);
    return { success: true, messageId: 'KILL_SWITCH_ACTIVE' };
  }
}

export const whatchimpClient = new WhatChimpService();
export default whatchimpClient;
