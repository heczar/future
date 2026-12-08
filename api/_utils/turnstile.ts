export interface TurnstileVerificationResult {
  ok: boolean;
  configured: boolean;
  statusCode: number;
  error?: string;
  codes?: string[];
}

export function extractClientIp(req: any): string {
  return (
    req?.headers?.["cf-connecting-ip"] ||
    req?.headers?.["x-forwarded-for"] ||
    req?.socket?.remoteAddress ||
    ""
  )
    .toString()
    .split(",")[0]
    .trim();
}

function formatTurnstileFailure(codes: string[]): string {
  if (codes.includes("invalid-input-secret")) {
    return "Error de configuración del servidor Cloudflare Turnstile (invalid-input-secret). Contacta al administrador.";
  }
  if (codes.includes("timeout-or-duplicate")) {
    return "La verificación de Cloudflare expiró o ya fue usada. Esperando nueva verificación automática...";
  }
  if (codes.length > 0) {
    return `La verificación humana de Cloudflare Turnstile no fue válida (${codes.join(", ")}). Intenta nuevamente.`;
  }
  return "La verificación humana de Cloudflare Turnstile no fue válida. Intenta nuevamente.";
}

export async function verifyTurnstileToken(
  tokenRaw: unknown,
  remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const secretKey = (process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY || "").trim();
  const token = String(tokenRaw || "").trim();

  if (!secretKey) {
    return { ok: true, configured: false, statusCode: 200 };
  }

  if (!token) {
    return {
      ok: false,
      configured: true,
      statusCode: 400,
      error: "Espera unos segundos a que complete la verificación de Cloudflare Turnstile.",
    };
  }

  try {
    const body = new URLSearchParams();
    body.set("secret", secretKey);
    body.set("response", token);
    if (remoteIp) {
      body.set("remoteip", remoteIp);
    }

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: AbortSignal.timeout(10000),
    });

    const verifyJson = (await verifyRes.json()) as {
      success?: boolean;
      hostname?: string;
      "error-codes"?: string[];
    };

    if (!verifyJson.success) {
      const codes = Array.isArray(verifyJson["error-codes"]) ? verifyJson["error-codes"] : [];
      console.warn("[TURNSTILE VERIFY FAILED]", {
        codes,
        hostname: verifyJson.hostname || "",
        hasRemoteIp: Boolean(remoteIp),
      });
      return {
        ok: false,
        configured: true,
        statusCode: 403,
        error: formatTurnstileFailure(codes),
        codes,
      };
    }

    return { ok: true, configured: true, statusCode: 200 };
  } catch (err: any) {
    console.error("[TURNSTILE VERIFY ERROR]", err?.message || err);
    return {
      ok: false,
      configured: true,
      statusCode: 500,
      error: "No se pudo conectar con Cloudflare Turnstile. Reintenta en unos segundos.",
    };
  }
}
