const DEFAULT_FIREBASE_DB_ID = "ai-studio-940ee2eb-eba9-4b19-a623-7185c5a75909";

let cachedAdminApp: any = null;
let cachedFirestoreDb: any = null;
let firestoreAttempted = false;

export function hasFirebaseAdminEnv(): boolean {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
  );
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value as Record<string, any>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function getSharedFirestoreDb(): Promise<any | null> {
  if (cachedFirestoreDb) return cachedFirestoreDb;
  if (firestoreAttempted && !hasFirebaseAdminEnv()) return null;
  firestoreAttempted = true;

  if (!hasFirebaseAdminEnv()) return null;

  try {
    const { initializeApp, cert, getApps } = await import("firebase-admin/app");
    const { getFirestore } = await import("firebase-admin/firestore");

    if (!cachedAdminApp) {
      cachedAdminApp =
        getApps().length > 0
          ? getApps()[0]
          : initializeApp({
              credential: cert({
                projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
                clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
                privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
              }),
            });
    }

    const targetDbId = (process.env.FIREBASE_FIRESTORE_DATABASE_ID || DEFAULT_FIREBASE_DB_ID).trim();
    try {
      const dbNamed = getFirestore(cachedAdminApp, targetDbId);
      await dbNamed.collection("_healthcheck").limit(1).get();
      try {
        dbNamed.settings({ ignoreUndefinedProperties: true });
      } catch (_) {}
      cachedFirestoreDb = dbNamed;
      return cachedFirestoreDb;
    } catch {
      const dbDefault = getFirestore(cachedAdminApp);
      await dbDefault.collection("_healthcheck").limit(1).get();
      try {
        dbDefault.settings({ ignoreUndefinedProperties: true });
      } catch (_) {}
      cachedFirestoreDb = dbDefault;
      return cachedFirestoreDb;
    }
  } catch (err: any) {
    console.warn("[FIRESTORE ADMIN] Firestore unavailable, using fallback:", err?.message || err);
    return null;
  }
}
