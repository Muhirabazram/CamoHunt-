/* =========================================
   CAMO HUNT! — Firebase Configuration
   ========================================= */

// TODO: REPlACE THIS OBJECT WITH YOUR ACTUAL FIREBASE CONFIG
// 1. Go to Firebase Console (console.firebase.google.com)
// 2. Create a new project (e.g., "Camo Hunt")
// 3. Click the Web icon (</>) to add a web app
// 4. Copy the firebaseConfig object and paste it below:

const firebaseConfig = {
  apiKey: "AIzaSyCFBUFvvuLUKDrrkQf-Q0PTd9ZbtZNE0aA",
  authDomain: "camo-hunt-82165.firebaseapp.com",
  projectId: "camo-hunt-82165",
  storageBucket: "camo-hunt-82165.firebasestorage.app",
  messagingSenderId: "1075772860680",
  appId: "1:1075772860680:web:44849a330760aabee0e4bd",
  measurementId: "G-TFD16XHYXN"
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
