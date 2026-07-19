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

    // Change Avatar button
    const btnChangeAvatar = document.getElementById('btnChangeAvatar');
    if (btnChangeAvatar) {
      btnChangeAvatar.addEventListener('click', (e) => {
        e.preventDefault();
        openAvatarModal();
      });
    }

    // Change Border button
    const btnChangeBorder = document.getElementById('btnChangeBorder');
    if (btnChangeBorder) {
      btnChangeBorder.addEventListener('click', (e) => {
        e.preventDefault();
        openBorderModal();
      });
    }

    // Close Avatar Modal
    const closeChangeAvatar = document.getElementById('closeChangeAvatar');
    if (closeChangeAvatar) {
      closeChangeAvatar.addEventListener('click', () => Modals.close('modalChangeAvatar'));
    }

    // Close Border Modal
    const closeChangeBorder = document.getElementById('closeChangeBorder');
    if (closeChangeBorder) {
      closeChangeBorder.addEventListener('click', () => Modals.close('modalChangeBorder'));
    }

    // Avatar Upload Area
    const avatarUploadArea = document.getElementById('avatarUploadArea');
    const avatarFileInput = document.getElementById('avatarFileInput');
    if (avatarUploadArea && avatarFileInput) {
      avatarUploadArea.addEventListener('click', () => avatarFileInput.click());
      avatarFileInput.addEventListener('change', handleAvatarUpload);
    }

    // Delete Avatar Button
    const btnDeleteAvatar = document.getElementById('btnDeleteAvatar');
    if (btnDeleteAvatar) {
      btnDeleteAvatar.addEventListener('click', (e) => {
        e.preventDefault();
        deleteAvatar();
      });
    }

    // Avatar Preview - click to see full size
    const avatarEl = document.getElementById('profileAvatar');
    if (avatarEl) {
      avatarEl.style.cursor = 'pointer';
      avatarEl.addEventListener('click', () => {
        const src = avatarEl.src;
        if (src && !src.includes('avatar-placeholder')) {
          const previewImg = document.getElementById('avatarPreviewImg');
          if (previewImg) {
            previewImg.src = src;
            Modals.open('modalAvatarPreview');
          }
        }
      });
    }

    // Click overlay to close preview
    const modalPreview = document.getElementById('modalAvatarPreview');
    if (modalPreview) {
      modalPreview.addEventListener('click', () => Modals.close('modalAvatarPreview'));
    }

    // Click overlay to close
    const modalAvatar = document.getElementById('modalChangeAvatar');
    const modalBorder = document.getElementById('modalChangeBorder');
    if (modalAvatar) {
      modalAvatar.addEventListener('click', (e) => {
        if (e.target === modalAvatar) Modals.close('modalChangeAvatar');
      });
    }
    if (modalBorder) {
      modalBorder.addEventListener('click', (e) => {
        if (e.target === modalBorder) Modals.close('modalChangeBorder');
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

    const loadFromFirestore = async (retryCount = 0) => {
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

          // Apply avatar
          if (data.avatar) {
            applyAvatar(data.avatar);
          } else {
            applyAvatar(null);
          }

          // Apply border
          if (data.border) {
            applyBorder(data.border);
          }

          // Trigger counters update manually
          const event = new Event('input');
          document.getElementById('profileUsername').dispatchEvent(event);
          document.getElementById('profileBio').dispatchEvent(event);
        }
      } catch (e) {
        console.error("Error fetching profile:", e);
        // Retry once after 1 second
        if (retryCount < 1) {
          setTimeout(() => loadFromFirestore(retryCount + 1), 1000);
        }
      }
    };

    await loadFromFirestore();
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
      t = Settings.getTranslations()[lang];
    }

    const isIndo = (typeof Settings !== 'undefined' && Settings.get().language === 'id');
    const staticText = isIndo ? "Tanggal lahir hanya bisa diubah satu kali saja." : "Birthday can only be changed once.";

    if (t) {
      infoEl.textContent = t.birthdayInfo;
    } else {
      infoEl.textContent = staticText;
    }
    
    infoEl.style.color = 'rgba(255, 255, 255, 0.7)';
  }

  function refreshTranslation(t) {
    updateBirthdayInfo(t);
  }

  // --- Avatar & Border Functions ---

  const presetAvatars = [
    { id: 1, name: 'Avatar 1', src: 'assets/images/avatars/avatar-1.png' },
    { id: 2, name: 'Avatar 2', src: 'assets/images/avatars/avatar-2.png' },
    { id: 3, name: 'Avatar 3', src: 'assets/images/avatars/avatar-3.png' },
    { id: 4, name: 'Avatar 4', src: 'assets/images/avatars/avatar-4.png' },
    { id: 5, name: 'Avatar 5', src: 'assets/images/avatars/avatar-5.png' },
    { id: 6, name: 'Avatar 6', src: 'assets/images/avatars/avatar-6.png' }
  ];

  const borderColors = [
    { name: 'Default', color: '#222222' },
    { name: 'Gold', color: '#ffda5a' },
    { name: 'Ocean', color: '#007aff' },
    { name: 'Emerald', color: '#34c759' },
    { name: 'Ruby', color: '#ff3b30' },
    { name: 'Purple', color: '#af52de' },
    { name: 'Pink', color: '#ff2d55' },
    { name: 'Cyan', color: '#5ac8fa' }
  ];

  function openAvatarModal() {
    const presetsContainer = document.getElementById('avatarPresets');
    if (presetsContainer) {
      presetsContainer.innerHTML = '';
      presetAvatars.forEach(avatar => {
        const btn = document.createElement('div');
        btn.className = 'avatar-preset';
        btn.innerHTML = `<img src="${avatar.src}" alt="${avatar.name}" style="width:100%;height:100%;object-fit:cover;border-radius:15px;">`;
        btn.title = avatar.name;
        btn.addEventListener('click', () => selectPresetAvatar(avatar));
        presetsContainer.appendChild(btn);
      });
    }
    Modals.open('modalChangeAvatar');
  }

  function openBorderModal() {
    const presetsContainer = document.getElementById('borderPresets');
    if (presetsContainer) {
      presetsContainer.innerHTML = '';
      borderColors.forEach(border => {
        const btn = document.createElement('div');
        btn.className = 'border-option';
        btn.style.borderColor = border.color;
        btn.style.background = border.color === '#222222' ? 'rgba(255,255,255,0.1)' : border.color + '33';
        btn.title = border.name;
        btn.addEventListener('click', () => selectBorder(border.color));
        presetsContainer.appendChild(btn);
      });
    }
    Modals.open('modalChangeBorder');
  }

  function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target.result;
      await saveAvatar(base64);
      applyAvatar(base64);
      onAvatarChanged();
      Modals.close('modalChangeAvatar');
      Modals.showToast('Avatar updated!');
    };
    reader.readAsDataURL(file);
  }

  async function selectPresetAvatar(avatar) {
    const avatarData = `preset:${avatar.id}`;
    await saveAvatar(avatarData);
    applyAvatar(avatarData);
    onAvatarChanged();
    Modals.close('modalChangeAvatar');
    Modals.showToast('Avatar updated!');
  }

  async function selectBorder(color) {
    await saveBorder(color);
    const avatarEl = document.getElementById('profileAvatar');
    if (avatarEl) {
      avatarEl.style.borderColor = color;
    }
    onBorderChanged();
    Modals.close('modalChangeBorder');
    Modals.showToast('Border updated!');
  }

  async function deleteAvatar() {
    await saveAvatar(null);
    applyAvatar(null);
    onAvatarChanged();
    Modals.close('modalChangeAvatar');
    Modals.showToast('Avatar removed!');
  }

  function onAvatarChanged() {
    // Sync avatar to sign-in button
    if (typeof Auth !== 'undefined' && Auth.updateAuthUI) {
      const user = Auth.getCurrentUser ? Auth.getCurrentUser() : null;
      if (user) Auth.updateAuthUI(user);
    }
  }

  function onBorderChanged() {
    // Sync border to sign-in button
    if (typeof Auth !== 'undefined' && Auth.updateAuthUI) {
      const user = Auth.getCurrentUser ? Auth.getCurrentUser() : null;
      if (user) Auth.updateAuthUI(user);
    }
  }

  async function saveAvatar(avatarData) {
    // Save to Firestore only (logged in users only)
    if (currentUserUid && window.fbDb) {
      try {
        await window.fbDb.collection('users').doc(currentUserUid).update({ avatar: avatarData });
      } catch (e) {
        console.error('Failed to save avatar:', e);
      }
    }
  }

  async function saveBorder(color) {
    // Save to Firestore only (logged in users only)
    if (currentUserUid && window.fbDb) {
      try {
        await window.fbDb.collection('users').doc(currentUserUid).update({ border: color });
      } catch (e) {
        console.error('Failed to save border:', e);
      }
    }
  }

  // Default avatar inline SVG
  const defaultAvatarSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23666'/%3E%3Ccircle cx='50' cy='40' r='18' fill='%23fff'/%3E%3Cpath d='M22 88 Q50 62 78 88' stroke='%23fff' stroke-width='8' fill='none'/%3E%3C/svg%3E";

  function applyAvatar(avatarData) {
    const avatarEl = document.getElementById('profileAvatar');
    if (!avatarEl) return;

    if (!avatarData) {
      // Reset ke default
      avatarEl.src = defaultAvatarSvg;
      return;
    }

    if (avatarData.startsWith('preset:')) {
      const id = parseInt(avatarData.split(':')[1]);
      const preset = presetAvatars.find(a => a.id === id);
      if (preset) {
        avatarEl.src = preset.src;
      }
    } else {
      avatarEl.src = avatarData;
    }
  }

  function applyBorder(color) {
    const avatarEl = document.getElementById('profileAvatar');
    if (avatarEl && color) {
      avatarEl.style.borderColor = color;
    }
  }

  return {
    init,
    loadUserData,
    refreshTranslation,
    applyAvatar,
    applyBorder,
    deleteAvatar
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(Profile.init, 500);
});
