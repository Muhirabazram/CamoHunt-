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

// Initialize Firebase
let app, auth, db;
try {
  app = firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
  console.log('🔥 Firebase initialized successfully!');
} catch (error) {
  console.error("Firebase init error", error);
}

// Export for other modules to use
window.fbApp = app;
window.fbAuth = auth;
window.fbDb = db;
