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
    confirmDelete: 'modalConfirmDelete',
    levelSelect: 'modalLevelSelect',
    createRoom: 'modalCreateRoom',
    joinRoom: 'modalJoinRoom',
    waitingRoom: 'modalWaitingRoom',
    leaderboard: 'modalLeaderboard',
    loginWarning: 'modalLoginWarning',
    tutorial: 'modalTutorial',
    hintConfirm: 'modalHintConfirm',
    fakeAd: 'modalFakeAd',
    changeAvatar: 'modalChangeAvatar',
    changeBorder: 'modalChangeBorder',
    avatarPreview: 'modalAvatarPreview'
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
    const closeLoginWarning = document.getElementById('closeLoginWarning');
    const closeTutorial = document.getElementById('closeTutorial');

    if (closeAbout) closeAbout.addEventListener('click', () => closeModal('modalAbout'));
    if (closeBug) closeBug.addEventListener('click', () => closeModal('modalBug'));
    if (closeSupport) closeSupport.addEventListener('click', () => closeModal('modalSupport'));
    if (closeSettings) closeSettings.addEventListener('click', () => closeModal('modalSettings'));
    if (closeSignIn) closeSignIn.addEventListener('click', () => closeModal('modalSignIn'));
    if (closeSignUp) closeSignUp.addEventListener('click', () => closeModal('modalSignUp'));
    if (closeProfile) closeProfile.addEventListener('click', () => closeModal('modalProfile'));
    if (closeResetPass) closeResetPass.addEventListener('click', () => closeModal('modalResetPass'));
    if (closeConfirmDelete) closeConfirmDelete.addEventListener('click', () => closeModal('modalConfirmDelete'));
    if (closeLoginWarning) closeLoginWarning.addEventListener('click', () => closeModal('modalLoginWarning'));
    if (closeTutorial) closeTutorial.addEventListener('click', () => {
      closeModal('modalTutorial');
      openLevelSelect();
    });

    // Hint Confirm
    const closeHintConfirm = document.getElementById('closeHintConfirm');
    if (closeHintConfirm) closeHintConfirm.addEventListener('click', () => closeModal('modalHintConfirm'));

    // --- Login Warning Buttons ---
    const btnWarningLogin = document.getElementById('btnWarningLogin');
    const btnWarningSkip = document.getElementById('btnWarningSkip');

    if (btnWarningLogin) {
      btnWarningLogin.addEventListener('click', () => {
        closeModal('modalLoginWarning');
        openModal('modalSignIn');
      });
    }

    if (btnWarningSkip) {
      btnWarningSkip.addEventListener('click', () => {
        closeModal('modalLoginWarning');
        openModal('modalTutorial');
      });
    }

    // --- Tutorial Button ---
    const btnTutorialDone = document.getElementById('btnTutorialDone');
    if (btnTutorialDone) {
      btnTutorialDone.addEventListener('click', () => {
        localStorage.setItem('camoHunt_tutorialSeen', 'true');
        closeModal('modalTutorial');
        openLevelSelect();
      });
    }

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

    // --- Play Button - Login check & Tutorial flow ---
    const btnPlay = document.getElementById('btnPlay');
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        const user = (typeof Auth !== 'undefined' && Auth.getCurrentUser) ? Auth.getCurrentUser() : null;
        const hasSeenTutorial = localStorage.getItem('camoHunt_tutorialSeen') === 'true';

        if (!user) {
          // Not logged in → show warning first
          openModal('modalLoginWarning');
        } else if (!hasSeenTutorial) {
          // Logged in but first time → show tutorial
          openModal('modalTutorial');
        } else {
          // Logged in and seen tutorial → go to level select
          openLevelSelect();
        }
      });
    }

    // Create - Handled by RoomSystem
    // Join - Handled by RoomSystem
    // Leaderboard - Handled by Leaderboard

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

  /**
   * Render star icons
   */
  function renderStars(count) {
    let html = '';
    for (let i = 1; i <= 3; i++) {
      html += `<span class="level-star ${i <= count ? 'level-star--filled' : ''}">★</span>`;
    }
    return html;
  }

  /**
   * Open Level Select and populate levels with star progress
   */
  async function openLevelSelect() {
    const levelGrid = document.getElementById('levelGrid');
    if (!levelGrid) return;

    // Get levels from GameEngine
    const levels = typeof GameEngine !== 'undefined' ? GameEngine.getLevels() : [];

    // Get user progress
    const user = (typeof Auth !== 'undefined' && Auth.getCurrentUser) ? Auth.getCurrentUser() : null;
    const allProgress = await Progress.getAllProgress(user ? user.uid : null);

    // Clear existing
    levelGrid.innerHTML = '';

    // Create level cards
    levels.forEach(level => {
      const progress = allProgress[level.levelId] || { stars: 0, bestScore: 0 };
      const stars = progress.stars || 0;

      const card = document.createElement('div');
      card.className = `level-card level-card--${level.difficulty}`;
      card.innerHTML = `
        <div class="level-card__number">${level.levelId}</div>
        <div class="level-card__name">${level.name}</div>
        <div class="level-card__difficulty">${level.difficulty}</div>
        <div class="level-card__stars">
          ${renderStars(stars)}
        </div>
      `;
      card.addEventListener('click', () => {
        startLevel(level.levelId);
      });
      levelGrid.appendChild(card);
    });

    openModal('modalLevelSelect');
  }

  /**
   * Start a specific level
   */
  function startLevel(levelId) {
    if (typeof GameEngine === 'undefined') {
      showToast('Game engine not loaded!');
      return;
    }

    // Load and start the level
    if (GameEngine.loadLevel(levelId)) {
      closeAll();
      GameEngine.startGame();
    } else {
      showToast('Failed to load level!');
    }
  }

  return {
    init,
    open: openModal,
    close: closeModal,
    closeAll,
    showToast,
    openLevelSelect
  };
})();
