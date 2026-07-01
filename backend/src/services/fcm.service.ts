import admin from 'firebase-admin';
import { config } from '../config';

let initialized = false;

function ensureFirebase(): boolean {
  if (initialized) return true;

  const { projectId, clientEmail, privateKey } = config.firebase;
  if (!projectId || !clientEmail || !privateKey) {
    return false;
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });

  initialized = true;
  return true;
}

export async function sendPushNotification(
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>,
): Promise<void> {
  if (!ensureFirebase()) {
    if (config.isDev) {
      console.log('[FCM] Skipped (no credentials):', { title, body });
    }
    return;
  }

  try {
    await admin.messaging().send({
      token,
      notification: { title, body },
      data: data ?? {},
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default' } } },
    });
  } catch (error) {
    console.error('[FCM] Send failed:', error);
  }
}
