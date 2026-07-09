/* =========================================
   CAMO HUNT! — Firebase Configuration
   ========================================= */

// TODO: REPlACE THIS OBJECT WITH YOUR ACTUAL FIREBASE CONFIG
// 1. Go to Firebase Console (console.firebase.google.com)
// 2. Create a new project (e.g., "Camo Hunt")
// 3. Click the Web icon (</>) to add a web app
// 4. Copy the firebaseConfig object and paste it below:

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase only if the API key is set
let app, auth, db;
if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
  app = firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
  console.log('🔥 Firebase initialized successfully!');
} else {
  console.warn('⚠️ Firebase is not configured yet! Please update js/firebase-config.js');
}

// Export for other modules to use
window.fbApp = app;
window.fbAuth = auth;
window.fbDb = db;
