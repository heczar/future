import Stripe from 'stripe';

let _stripeClient: Stripe | null = null;

function getStripeClient(): Stripe | null {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key) return null;
  if (!_stripeClient) {
    _stripeClient = new Stripe(key, {
      apiVersion: '2025-02-24.acacia' as any
    });
  }
  return _stripeClient;
}

export async function createCheckoutSessionHandler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(503).json({ error: 'STRIPE_SECRET_KEY no configurada en el entorno' });
    }
    const { planId, planName, price, userEmail, userId, credits } = req.body || {};

    if (!price || Number(price) <= 0) {
      return res.status(400).json({ error: 'Precio inválido' });
    }

    const host = req.headers.origin || req.headers.host ? (req.headers.origin || `https://${req.headers.host}`) : 'https://futura.com.ve';
    const cleanOrigin = host.startsWith('http') ? host : `https://${host}`;

    const numCredits = Number(credits) || (planId === 'pilot' ? 25 : planId === 'pro' ? 70 : planId === 'agency' ? 180 : 25);
    const amountInCents = Math.round(Number(price) * 100);

    console.log(`[STRIPE CHECKOUT] Creando sesión de pago para "${planName}" ($${price} USD) - Usuario: ${userEmail || userId || 'Anónimo'}`);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: planName || 'Membresía FUTURA',
              description: `Licencia oficial FUTURA Creative Suite (${numCredits} créditos de creación visual)`,
              images: ['https://futura.com.ve/logo.png']
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: userEmail && userEmail.includes('@') ? userEmail : undefined,
      client_reference_id: userId || userEmail || 'user_guest',
      metadata: {
        userId: String(userId || ''),
        userEmail: String(userEmail || ''),
        planId: String(planId || 'pilot'),
        planName: String(planName || 'FUTURA Plan'),
        credits: String(numCredits),
        price: String(price)
      },
      success_url: `${cleanOrigin}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}&plan=${encodeURIComponent(planId || 'pilot')}`,
      cancel_url: `${cleanOrigin}/?stripe_status=cancelled`
    });

    return res.status(200).json({
      success: true,
      url: session.url,
      sessionId: session.id
    });
  } catch (err: any) {
    console.error('[STRIPE ERROR]', err);
    return res.status(500).json({
      error: err?.message || 'Error al conectar con Stripe'
    });
  }
}

export async function verifySessionHandler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(503).json({ error: 'STRIPE_SECRET_KEY no configurada en el entorno' });
    }
    const sessionId = (req.query.session_id || req.query.sessionId) as string;
    if (!sessionId) {
      return res.status(400).json({ error: 'Falta session_id' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    const isPaid = session.payment_status === 'paid';
    return res.status(200).json({
      success: true,
      paid: isPaid,
      status: session.status,
      customerEmail: session.customer_email || session.customer_details?.email,
      metadata: session.metadata,
      amountTotal: session.amount_total ? session.amount_total / 100 : 0
    });
  } catch (err: any) {
    console.error('[STRIPE VERIFY ERROR]', err);
    return res.status(500).json({
      error: err?.message || 'Error verificando sesión de Stripe'
    });
  }
}
