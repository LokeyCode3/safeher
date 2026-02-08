const admin = require('firebase-admin');

// Ensure you have the service account key JSON file referenced in env or passed as object
// For simplicity in this demo, we'll assume standard setup or mock if missing.
// In production, use process.env.GOOGLE_APPLICATION_CREDENTIALS or init with params.

const projectId = process.env.FIREBASE_PROJECT_ID;
const isMock = !projectId || projectId.includes('mock');

let isInitialized = false;

try {
  // If we had a real service account file:
  // const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
  // admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  
  // For now, check if we have project ID to attempt default init (e.g. on GCP)
  if (!isMock && projectId) {
    admin.initializeApp(); 
    isInitialized = true;
    console.log('Firebase Admin initialized.');
  }
} catch (error) {
  console.warn('Firebase Admin initialization failed:', error.message);
}

const sendPushNotification = async (fcmToken, title, body, data = {}) => {
  if (isMock) {
    console.log(`\n[DEMO MODE] 🔔 Simulate sending Push Notification to: ${fcmToken}`);
    console.log(`Title: ${title}`);
    console.log(`Body: ${body}\n`);
    return { success: true };
  }

  if (!isInitialized || !fcmToken) {
    console.warn('Firebase not initialized or no token. Skipping Push.');
    return;
  }

  const message = {
    notification: {
      title: title,
      body: body,
    },
    data: data,
    token: fcmToken,
  };

  try {
    const response = await admin.messaging().send(message);
    console.log('Successfully sent message:', response);
    return response;
  } catch (error) {
    console.error('Error sending message:', error);
  }
};

module.exports = {
  sendPushNotification,
};
