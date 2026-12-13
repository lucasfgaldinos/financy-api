import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { env } from './env';

export const initializeFirebaseAdmin = (): void => {
  if (getApps()[0]) return;

  const { FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, FIREBASE_PROJECT_ID } =
    env;

  if (!FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY || !FIREBASE_PROJECT_ID) {
    throw new Error('Falha ao iniciar Firebase - faltando credenciais.');
  }

  try {
    initializeApp({
      credential: cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: FIREBASE_PRIVATE_KEY,
      }),
    });
  } catch (error) {
    console.error('Falha ao conectar ao Firebase.', error);
    process.exit(1);
  }
};
