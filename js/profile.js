/* =========================================
   CAMO HUNT! — Profile Logic
   ========================================= */

const Profile = (() => {
  let currentUserUid = null;
  let birthdayUpdated = false;

  function init() {
    setupEventListeners();
    setupCharCounters();
  }

  function setupCharCounters() {
    const inputUsername = document.getElementById('profileUsername');
    const counterUsername = document.getElementById('usernameCounter');
    
    if (inputUsername && counterUsername) {
      inputUsername.addEventListener('input', () => {
        const remaining = 16 - inputUsername.value.length;
        counterUsername.textContent = remaining;
      });
    }

    const inputBio = document.getElementById('profileBio');
    const counterBio = document.getElementById('bioCounter');
    
    if (inputBio && counterBio) {
      inputBio.addEventListener('input', () => {
        const remaining = 50 - inputBio.value.length;
        counterBio.textContent = remaining;
      });
    }
  }

  function setupEventListeners() {
    const formProfile = document.getElementById('formProfile');
    const btnDeleteAccount = document.getElementById('btnDeleteAccount');
    const btnResetPassword = document.getElementById('btnResetPassword');
    
    // Profile Edit Submit
    if (formProfile) {
      formProfile.addEventListener('submit', handleProfileUpdate);
    }

    // Modal navigation
    if (btnResetPassword) {
      btnResetPassword.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') Modals.open('modalResetPass');
      });
    }

    if (btnDeleteAccount) {
      btnDeleteAccount.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') Modals.open('modalConfirmDelete');
      });
    }

    // Nested Modal logic
    const formResetPass = document.getElementById('formResetPass');
    if (formResetPass) {
      formResetPass.addEventListener('submit', handleResetPassword);
    }

    const btnConfirmDelete = document.getElementById('btnConfirmDelete');
    const btnCancelDelete = document.getElementById('btnCancelDelete');
    
    if (btnConfirmDelete) btnConfirmDelete.addEventListener('click', confirmDeleteAccount);
    if (btnCancelDelete) {
      btnCancelDelete.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') Modals.close('modalConfirmDelete');
      });
    }

    // Not yet implemented buttons
    const btnChangeAvatar = document.getElementById('btnChangeAvatar');
    const btnChangeBorder = document.getElementById('btnChangeBorder');
    if (btnChangeAvatar) {
      btnChangeAvatar.addEventListener('click', (e) => {
        e.preventDefault();
        Modals.showToast("Change Avatar coming soon!");
      });
    }
    if (btnChangeBorder) {
      btnChangeBorder.addEventListener('click', (e) => {
        e.preventDefault();
        Modals.showToast("Change Border coming soon!");
      });
    }

    // Logout
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
      btnLogout.addEventListener('click', async (e) => {
        e.preventDefault();
        if (window.fbAuth) {
          try {
            await window.fbAuth.signOut();
            Modals.closeAll();
            Modals.showToast("Logged out successfully");
          } catch (error) {
            console.error("Logout error:", error);
          }
        }
      });
    }
  }

  /**
   * Load user data from Firestore and populate the form
   */
  async function loadUserData(uid) {
    currentUserUid = uid;
    if (!window.fbDb) return;

    try {
      const doc = await window.fbDb.collection('users').doc(uid).get();
      if (doc.exists) {
        const data = doc.data();
        
        // Populate inputs
        document.getElementById('profileUsername').value = data.username || '';
        document.getElementById('profileEmail').value = data.email || window.fbAuth.currentUser.email;
        document.getElementById('profileCountry').value = data.country || 'Other';
        document.getElementById('profileGender').value = data.gender || 'Prefer not to say';
        document.getElementById('profileBio').value = data.bio || '';
        
        const birthdayInput = document.getElementById('profileBirthday');
        birthdayInput.value = data.birthday || '';
        
        birthdayUpdated = data.birthdayUpdated || false;
        
        // Lock birthday if already updated once
        if (birthdayUpdated && data.birthday !== "") {
          birthdayInput.setAttribute('disabled', 'true');
          birthdayInput.style.opacity = '0.7';
        } else {
          birthdayInput.removeAttribute('disabled');
          birthdayInput.style.opacity = '1';
        }

        updateBirthdayInfo();

        // Update Google Photo if exists
        const user = window.fbAuth.currentUser;
        if (user && user.photoURL) {
          document.getElementById('profileAvatar').src = user.photoURL;
        }

        // Trigger counters update manually
        const event = new Event('input');
        document.getElementById('profileUsername').dispatchEvent(event);
        document.getElementById('profileBio').dispatchEvent(event);

      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  }

  /**
   * Handle updating profile data
   */
  async function handleProfileUpdate(e) {
    e.preventDefault();
    if (!window.fbDb || !currentUserUid) return;

    const usernameInput = document.getElementById('profileUsername').value;
    const country = document.getElementById('profileCountry').value;
    const gender = document.getElementById('profileGender').value;
    const birthdayInput = document.getElementById('profileBirthday');
    const birthday = birthdayInput.value;
    const bio = document.getElementById('profileBio').value;

    const username = usernameInput.length > 16 ? usernameInput.slice(0, 16) : usernameInput;

    const updateData = {
      username: username,
      country: country,
      gender: gender,
      bio: bio
    };

    // Update birthday if it wasn't locked
    let checkingBirthdayLock = false;
    if (!birthdayUpdated && !birthdayInput.disabled && birthday !== "") {
      updateData.birthday = birthday;
      updateData.birthdayUpdated = true;
      checkingBirthdayLock = true;
    }

    try {
      const user = window.fbAuth.currentUser;
      
      // Update Auth Profile
      await user.updateProfile({ displayName: username });
      
      // Update Firestore (use set with merge to avoid missing document errors)
      await window.fbDb.collection('users').doc(currentUserUid).set(updateData, { merge: true });
      
      Modals.showToast("Profile updated successfully!");
      
      if (checkingBirthdayLock) {
        birthdayUpdated = true;
        birthdayInput.setAttribute('disabled', 'true');
        birthdayInput.style.opacity = '0.7';
      }

    } catch (error) {
      console.error("Error updating profile:", error);
      Modals.showToast(error.message);
    }
  }

  /**
   * Handle password reset
   */
  async function handleResetPassword(e) {
    e.preventDefault();
    const user = window.fbAuth && window.fbAuth.currentUser;
    if (!user) return;

    const newPass = document.getElementById('resetNewPass').value;
    const confirmPass = document.getElementById('resetConfirmPass').value;

    if (newPass !== confirmPass) {
      Modals.showToast("Passwords do not match!");
      return;
    }

    try {
      await user.updatePassword(newPass);
      Modals.showToast("Password updated successfully!");
      Modals.close('modalResetPass');
      document.getElementById('formResetPass').reset();
    } catch (error) {
      console.error(error);
      if (error.code === 'auth/requires-recent-login') {
        Modals.showToast("Please logout and login again to reset password.");
      } else {
        Modals.showToast(error.message);
      }
    }
  }

  /**
   * Handle account deletion
   */
  async function confirmDeleteAccount() {
    const user = window.fbAuth && window.fbAuth.currentUser;
    if (!user || !window.fbDb) return;

    try {
      const uid = user.uid;
      // Delete Auth
      await user.delete();
      // Delete Firestore doc
      await window.fbDb.collection('users').doc(uid).delete();
      
      Modals.closeAll();
      Modals.showToast("Account deleted.");
      
      // Auth observer in auth.js will handle UI update
    } catch (error) {
      console.error(error);
      if (error.code === 'auth/requires-recent-login') {
        Modals.showToast("Please logout and login again to delete account.");
      } else {
        Modals.showToast(error.message);
      }
    }
  }

  function updateBirthdayInfo(tObj = null) {
    const infoEl = document.getElementById('birthdayInfo');
    if (!infoEl) return;
    
    let t = tObj;
    if (!t && typeof Settings !== 'undefined') {
      const lang = Settings.get().language;
      t = Settings.getTranslations()[lang]; // we need to add getTranslations to Settings, or just hardcode text here
    }

    // Since we don't have getTranslations exported, let's just grab the text based on Settings.get().language
    const isIndo = (typeof Settings !== 'undefined' && Settings.get().language === 'id');
    const textLocked = isIndo ? "Tanggal lahir hanya bisa diubah satu kali saja. Anda sudah mengubahnya." : "Birthday can only be changed once. You have already changed it.";
    const textUnlocked = isIndo ? "Tanggal lahir hanya bisa diubah satu kali saja. Anda masih punya 1 kesempatan." : "Birthday can only be changed once. You still have 1 chance to change it.";

    if (t) {
      infoEl.textContent = birthdayUpdated ? t.birthdayInfoLocked : t.birthdayInfoUnlocked;
    } else {
      infoEl.textContent = birthdayUpdated ? textLocked : textUnlocked;
    }
    
    infoEl.style.color = birthdayUpdated ? 'rgba(255, 100, 100, 0.9)' : 'rgba(255, 255, 255, 0.7)';
  }

  function refreshTranslation(t) {
    updateBirthdayInfo(t);
  }

  return {
    init,
    loadUserData,
    refreshTranslation
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(Profile.init, 500);
});
