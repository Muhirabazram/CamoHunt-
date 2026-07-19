/* =========================================
   CAMO HUNT! — Authentication Logic
   ========================================= */

const Auth = (() => {
  let currentUser = null;

  function init() {
    if (!window.fbAuth) return;

    // Listen to auth state changes
    window.fbAuth.onAuthStateChanged(user => {
      currentUser = user;
      updateAuthUI(user);
      if (user && typeof Profile !== 'undefined') {
        Profile.loadUserData(user.uid);
      }
      // Sync localStorage progress to Firestore on login
      if (user && typeof Progress !== 'undefined') {
        Progress.syncToFirestore(user.uid);
      }
    });

    setupEventListeners();
  }

  function setupEventListeners() {
    // Modal Navigation Links
    const linkToSignUp = document.getElementById('linkToSignUp');
    const linkToSignIn = document.getElementById('linkToSignIn');

    if (linkToSignUp) {
      linkToSignUp.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof Modals !== 'undefined') {
          Modals.close('modalSignIn');
          Modals.open('modalSignUp');
        }
      });
    }

    if (linkToSignIn) {
      linkToSignIn.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof Modals !== 'undefined') {
          Modals.close('modalSignUp');
          Modals.open('modalSignIn');
        }
      });
    }

    // Forms
    const formSignIn = document.getElementById('formSignIn');
    const formSignUp = document.getElementById('formSignUp');
    const btnGoogleSignIn = document.getElementById('btnGoogleSignIn');

    if (formSignIn) {
      formSignIn.addEventListener('submit', handleSignIn);
    }

    if (formSignUp) {
      formSignUp.addEventListener('submit', handleSignUp);
    }

    if (btnGoogleSignIn) {
      btnGoogleSignIn.addEventListener('click', handleGoogleSignIn);
    }

    // Password Toggle Visibility
    const toggleButtons = document.querySelectorAll('.btn-toggle-pass');
    toggleButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const input = e.target.previousElementSibling;
        if (input.type === 'password') {
          input.type = 'text';
          e.target.style.opacity = '0.5';
        } else {
          input.type = 'password';
          e.target.style.opacity = '1';
        }
      });
    });
  }

  /**
   * Truncate string to max length
   */
  function truncateString(str, num) {
    if (str.length <= num) return str;
    return str.slice(0, num);
  }

  /**
   * Handle Email/Password Sign Up
   */
  async function handleSignUp(e) {
    e.preventDefault();
    if (!window.fbAuth) return showSetupWarning();

    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;
    const country = document.getElementById('signupCountry').value;

    if (password !== confirm) {
      Modals.showToast("Passwords do not match!");
      return;
    }

    if (!country) {
      Modals.showToast("Please select a country!");
      return;
    }

    try {
      const userCredential = await window.fbAuth.createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      // Update Firebase Profile
      await user.updateProfile({ displayName: username });

      // Save additional data to Firestore
      if (window.fbDb) {
        await window.fbDb.collection('users').doc(user.uid).set({
          uid: user.uid,
          username: username,
          email: email,
          country: country,
          gender: "Prefer not to say",
          birthday: "",
          birthdayUpdated: false,
          bio: "I'm a hidden chameleon!",
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      }

      // Send Verification Email
      await user.sendEmailVerification();
      Modals.showToast("Account created! Please check your email to verify before logging in.");
      
      // Sign out immediately so they have to verify first
      await window.fbAuth.signOut();
      
      Modals.close('modalSignUp');
      formSignUp.reset();

    } catch (error) {
      console.error(error);
      Modals.showToast(error.message);
    }
  }

  /**
   * Handle Email/Password Sign In
   */
  async function handleSignIn(e) {
    e.preventDefault();
    if (!window.fbAuth) return showSetupWarning();

    const email = document.getElementById('signinEmail').value;
    const password = document.getElementById('signinPassword').value;

    try {
      const userCredential = await window.fbAuth.signInWithEmailAndPassword(email, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        await window.fbAuth.signOut();
        Modals.showToast("Please verify your email first! Check your inbox.");
        return;
      }
      
      Modals.close('modalSignIn');
      Modals.showToast("Successfully logged in!");
      document.getElementById('formSignIn').reset();
    } catch (error) {
      console.error(error);
      Modals.showToast(error.message);
    }
  }

  /**
   * Handle Google Sign In
   */
  async function handleGoogleSignIn() {
    if (!window.fbAuth) return showSetupWarning();

    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      const result = await window.fbAuth.signInWithPopup(provider);
      const user = result.user;

      // Check if user exists in Firestore
      if (window.fbDb) {
        const userRef = window.fbDb.collection('users').doc(user.uid);
        const doc = await userRef.get();

        if (!doc.exists) {
          // New Google User -> Create profile
          // Automatically truncate name to 16 chars max
          let displayName = user.displayName || "Player";
          displayName = truncateString(displayName, 16);

          await userRef.set({
            uid: user.uid,
            username: displayName,
            email: user.email,
            country: "Other", // Default, can be changed in profile
            gender: "Prefer not to say",
            birthday: "",
            birthdayUpdated: false,
            bio: "I'm a hidden chameleon!",
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        }
      }

      Modals.close('modalSignIn');
      Modals.showToast("Successfully logged in with Google!");
      
    } catch (error) {
      console.error(error);
      Modals.showToast(error.message);
    }
  }

  /**
   * Update Main Menu Button based on Auth state
   */
  async function updateAuthUI(user) {
    const btnSignIn = document.getElementById('btnSignIn');
    if (!btnSignIn) return;

    // Clone button to remove old event listeners easily
    const newBtn = btnSignIn.cloneNode(true);
    btnSignIn.parentNode.replaceChild(newBtn, btnSignIn);

    if (user) {
      // User is logged in
      const displayName = user.displayName || "Player";
      const shortName = truncateString(displayName, 16);

      // Default avatar SVG (inline, no file dependency)
      const defaultAvatar = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23666'/%3E%3Ccircle cx='50' cy='40' r='18' fill='%23fff'/%3E%3Cpath d='M22 88 Q50 62 78 88' stroke='%23fff' stroke-width='8' fill='none'/%3E%3C/svg%3E";

      // Set basic UI immediately (no async)
      newBtn.innerHTML = `
        <span>${shortName}</span>
        <span class="btn-signin__icon" style="border-color:#222">
          <img src="${defaultAvatar}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">
        </span>
      `;
      newBtn.style.background = 'rgba(40, 200, 80, 0.2)';
      newBtn.style.borderColor = 'rgba(40, 200, 80, 0.6)';

      newBtn.addEventListener('click', () => {
        if (typeof Profile !== 'undefined') Profile.loadUserData(user.uid);
        if (typeof Modals !== 'undefined') Modals.open('modalProfile');
      });

      // Load avatar from Firestore in background (non-blocking)
      if (window.fbDb) {
        const loadAvatarFromFirestore = (retryCount = 0) => {
          window.fbDb.collection('users').doc(user.uid).get().then(doc => {
            if (doc.exists) {
              const data = doc.data();
              const iconEl = newBtn.querySelector('.btn-signin__icon');
              const imgEl = iconEl ? iconEl.querySelector('img') : null;

              if (imgEl && data.avatar) {
                if (data.avatar.startsWith('preset:')) {
                  const presetAvatars = [
                    { id: 1, src: 'assets/images/avatars/avatar-1.png' },
                    { id: 2, src: 'assets/images/avatars/avatar-2.png' },
                    { id: 3, src: 'assets/images/avatars/avatar-3.png' },
                    { id: 4, src: 'assets/images/avatars/avatar-4.png' },
                    { id: 5, src: 'assets/images/avatars/avatar-5.png' },
                    { id: 6, src: 'assets/images/avatars/avatar-6.png' }
                  ];
                  const id = parseInt(data.avatar.split(':')[1]);
                  const preset = presetAvatars.find(p => p.id === id);
                  if (preset) {
                    imgEl.src = preset.src;
                  }
                } else {
                  imgEl.src = data.avatar;
                }
              }
              if (iconEl && data.border) {
                iconEl.style.borderColor = data.border;
              }
            }
          }).catch(() => {
            // Retry once after 1 second if failed
            if (retryCount < 1) {
              setTimeout(() => loadAvatarFromFirestore(retryCount + 1), 1000);
            }
          });
        };
        loadAvatarFromFirestore();
      }
    } else {
      // User is NOT logged in
      const lang = typeof Settings !== 'undefined' ? Settings.get().language : 'en';
      const text = lang === 'id' ? 'Masuk' : 'Sign In';

      newBtn.innerHTML = `<span>${text}</span><span class="btn-signin__icon">👤</span>`;
      newBtn.style.background = 'transparent';
      newBtn.style.borderColor = 'rgba(255, 255, 255, 0.4)';

      newBtn.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') Modals.open('modalSignIn');
      });
    }
  }

  function showSetupWarning() {
    if (typeof Modals !== 'undefined') {
      Modals.showToast("Firebase is not configured yet. Check firebase-config.js");
    }
  }

  return {
    init,
    getCurrentUser: () => currentUser,
    updateAuthUI
  };
})();

// Auto init if ready
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(Auth.init, 500); // Small delay to ensure firebase loads
});
