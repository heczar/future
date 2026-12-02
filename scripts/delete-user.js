/**
 * Script: delete-user.js
 * Uso: node scripts/delete-user.js raidem0593@gmail.com
 * 
 * Borra un usuario de Firebase Auth + su documento en Firestore "users/{uid}"
 * para simular un usuario completamente nuevo (útil para pruebas de flujo de registro).
 * 
 * Requiere: GOOGLE_APPLICATION_CREDENTIALS o la variable de entorno FIREBASE_SERVICE_ACCOUNT_JSON
 * Si no tienes service account, usa el método alternativo comentado más abajo.
 */

const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const path = require('path');
const fs = require('fs');

// ── Configuración ──────────────────────────────────────────────────────────────
const EMAIL_TO_DELETE = process.argv[2] || 'raidem0593@gmail.com';

// Busca el service account en estas rutas (en orden)
const SERVICE_ACCOUNT_PATHS = [
  path.join(__dirname, '..', 'serviceAccount.json'),
  path.join(__dirname, '..', 'service-account.json'),
  path.join(__dirname, '..', 'firebase-service-account.json'),
];

let serviceAccount;
for (const p of SERVICE_ACCOUNT_PATHS) {
  if (fs.existsSync(p)) {
    serviceAccount = require(p);
    console.log(`✅ Service account cargado desde: ${p}`);
    break;
  }
}

if (!serviceAccount) {
  console.error(`
❌ No se encontró el archivo de Service Account de Firebase.

Para obtenerlo:
1. Ve a https://console.firebase.google.com/project/TU_PROYECTO/settings/serviceaccounts
2. Haz click en "Generar nueva clave privada"
3. Guarda el JSON como: ${path.join(__dirname, '..', 'serviceAccount.json')}

ALTERNATIVA RÁPIDA (sin script):
Puedes borrar el usuario directamente desde Firebase Console:
1. Ve a https://console.firebase.google.com → Authentication → Users
2. Busca "${EMAIL_TO_DELETE}"  
3. Click en el menú (⋮) → "Eliminar cuenta"
4. Luego ve a Firestore → users → busca el documento del UID → bórralo también
`);
  process.exit(1);
}

// ── Inicializar Firebase Admin ──────────────────────────────────────────────
initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth();
const db = getFirestore();

async function deleteUserByEmail(email) {
  console.log(`\n🔍 Buscando usuario con email: ${email}...`);
  
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      console.log(`⚠️  Usuario no encontrado en Firebase Auth. Puede que ya haya sido eliminado.`);
      return;
    }
    throw err;
  }

  const uid = userRecord.uid;
  console.log(`✅ Usuario encontrado: UID = ${uid}`);
  console.log(`   Nombre: ${userRecord.displayName || '(sin nombre)'}`);
  console.log(`   Creado: ${userRecord.metadata.creationTime}`);

  // 1. Eliminar de Firebase Auth
  await auth.deleteUser(uid);
  console.log(`\n✅ Usuario eliminado de Firebase Auth`);

  // 2. Eliminar documento de Firestore
  const userRef = db.collection('users').doc(uid);
  const userSnap = await userRef.get();
  if (userSnap.exists) {
    await userRef.delete();
    console.log(`✅ Documento Firestore "users/${uid}" eliminado`);
  } else {
    console.log(`ℹ️  No había documento Firestore para este usuario`);
  }

  // 3. Eliminar futura_identities si existe
  try {
    const identityQuery = await db.collection('futura_identities')
      .where('firebaseUid', '==', uid)
      .get();
    if (!identityQuery.empty) {
      for (const doc of identityQuery.docs) {
        await doc.ref.delete();
        console.log(`✅ Identidad unificada "${doc.id}" eliminada de futura_identities`);
      }
    }
  } catch (e) {
    console.warn(`⚠️  No se pudo limpiar futura_identities:`, e.message);
  }

  // 4. Listar proyectos del usuario (sin borrar — requiere decisión manual)
  try {
    const projectsQuery = await db.collection('projects')
      .where('ownerId', '==', uid)
      .get();
    if (!projectsQuery.empty) {
      console.log(`\n⚠️  Este usuario tenía ${projectsQuery.size} proyecto(s) en Firestore:`);
      projectsQuery.docs.forEach(d => {
        console.log(`   - "${d.data().name || d.id}" (id: ${d.id})`);
      });
      console.log(`   Para borrarlos también, agrega --delete-projects a la llamada del script.`);
    }
  } catch (e) {}

  console.log(`\n🎉 Listo. "${email}" fue eliminado completamente. Ahora puedes registrarte como usuario nuevo.`);
}

deleteUserByEmail(EMAIL_TO_DELETE).catch(err => {
  console.error('Error inesperado:', err);
  process.exit(1);
});
