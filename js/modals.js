/* =========================================
   CAMO HUNT! — Modal System
   Handles opening/closing of all pop-up modals
   ========================================= */

const Modals = (() => {
  // --- Config ---
  const TOAST_DURATION = 3000; // ms
  let toastTimer = null;

  // --- Modal Registry ---
  const modalMap = {
    about: 'modalAbout',
    bug: 'modalBug',
    support: 'modalSupport',
    settings: 'modalSettings',
    signIn: 'modalSignIn',
    signUp: 'modalSignUp',
    profile: 'modalProfile',
    resetPass: 'modalResetPass',
    confirmDelete: 'modalConfirmDelete'
  };

  // --- Private Methods ---

  /**
   * Open a modal by its ID
   */
  function openModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (!overlay) return;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (typeof AudioManager !== 'undefined') {
      AudioManager.playSfx('modalOpen');
    }

    // Focus trap — focus the close button
    const closeBtn = overlay.querySelector('.modal__close');
    if (closeBtn) {
      setTimeout(() => closeBtn.focus(), 100);
    }
  }

  /**
   * Close a modal by its ID
   */
  function closeModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (!overlay) return;

    overlay.classList.remove('active');

    if (typeof AudioManager !== 'undefined') {
      AudioManager.playSfx('modalClose');
    }

    // Check if any modal is still open
    const anyOpen = Object.values(modalMap).some(id => {
      const el = document.getElementById(id);
      return el && el.classList.contains('active');
    });

    if (!anyOpen) {
      document.body.style.overflow = '';
    }
  }

  /**
   * Close all modals
   */
  function closeAll() {
    Object.values(modalMap).forEach(id => {
      const overlay = document.getElementById(id);
      if (overlay) overlay.classList.remove('active');
    });
    document.body.style.overflow = '';
  }

  // --- Public Methods ---

  /**
   * Initialize modal system — attach all event listeners
   */
  function init() {
    // --- Open buttons ---

    // About
    const btnAbout = document.getElementById('btnAbout');
    if (btnAbout) {
      btnAbout.addEventListener('click', () => openModal('modalAbout'));
    }

    // Report Bug
    const btnBug = document.getElementById('btnBug');
    if (btnBug) {
      btnBug.addEventListener('click', () => openModal('modalBug'));
    }

    // Support Us
    const btnSupport = document.getElementById('btnSupport');
    if (btnSupport) {
      btnSupport.addEventListener('click', () => openModal('modalSupport'));
    }

    // Settings
    const btnSettings = document.getElementById('btnSettings');
    if (btnSettings) {
      btnSettings.addEventListener('click', () => openModal('modalSettings'));
    }

    // --- Close buttons ---
    const closeAbout = document.getElementById('closeAbout');
    const closeBug = document.getElementById('closeBug');
    const closeSupport = document.getElementById('closeSupport');
    const closeSettings = document.getElementById('closeSettings');
    const closeSignIn = document.getElementById('closeSignIn');
    const closeSignUp = document.getElementById('closeSignUp');
    const closeProfile = document.getElementById('closeProfile');
    const closeResetPass = document.getElementById('closeResetPass');
    const closeConfirmDelete = document.getElementById('closeConfirmDelete');

    if (closeAbout) closeAbout.addEventListener('click', () => closeModal('modalAbout'));
    if (closeBug) closeBug.addEventListener('click', () => closeModal('modalBug'));
    if (closeSupport) closeSupport.addEventListener('click', () => closeModal('modalSupport'));
    if (closeSettings) closeSettings.addEventListener('click', () => closeModal('modalSettings'));
    if (closeSignIn) closeSignIn.addEventListener('click', () => closeModal('modalSignIn'));
    if (closeSignUp) closeSignUp.addEventListener('click', () => closeModal('modalSignUp'));
    if (closeProfile) closeProfile.addEventListener('click', () => closeModal('modalProfile'));
    if (closeResetPass) closeResetPass.addEventListener('click', () => closeModal('modalResetPass'));
    if (closeConfirmDelete) closeConfirmDelete.addEventListener('click', () => closeModal('modalConfirmDelete'));

    // --- Click on overlay to close ---
    Object.values(modalMap).forEach(modalId => {
      const overlay = document.getElementById(modalId);
      if (overlay) {
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) {
            closeModal(modalId);
          }
        });
      }
    });

    // --- ESC key to close ---
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAll();
      }
    });

    // --- "Coming Soon" buttons ---
    // Play
    const btnPlay = document.getElementById('btnPlay');
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        showToast(Settings.t('toastFeatureComingSoon'));
      });
    }

    // Create
    const btnCreate = document.getElementById('btnCreate');
    if (btnCreate) {
      btnCreate.addEventListener('click', () => {
        showToast(Settings.t('toastFeatureComingSoon'));
      });
    }

    // Join
    const btnJoin = document.getElementById('btnJoin');
    if (btnJoin) {
      btnJoin.addEventListener('click', () => {
        showToast(Settings.t('toastFeatureComingSoon'));
      });
    }

    // Leaderboard
    const btnLeaderboard = document.getElementById('btnLeaderboard');
    if (btnLeaderboard) {
      btnLeaderboard.addEventListener('click', () => {
        showToast(Settings.t('toastFeatureComingSoon'));
      });
    }

    // Sign In logic is now handled in auth.js
  }

  /**
   * Show a toast notification
   */
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    // Clear any existing timer
    if (toastTimer) {
      clearTimeout(toastTimer);
    }

    toast.textContent = message;
    toast.classList.add('show');

    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      toastTimer = null;
    }, TOAST_DURATION);
  }

  return {
    init,
    open: openModal,
    close: closeModal,
    closeAll,
    showToast
  };
})();
