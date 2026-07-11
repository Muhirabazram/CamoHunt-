/* =========================================
   CAMO HUNT! — Main Application
   Handles initialization, background slideshow,
   and overall app coordination
   ========================================= */

const CamoHunt = (() => {
  // --- Config ---
  const BG_INTERVAL = 5000; // 5 seconds between background changes
  const LOADING_DELAY = 1500; // Minimum loading screen duration (ms)

  // --- State ---
  let currentBgIndex = 0;
  let bgSlides = [];
  let bgTimer = null;

  // --- Background Slideshow ---

  /**
   * Initialize the background slideshow
   */
  function initSlideshow() {
    const slideshow = document.getElementById('bgSlideshow');
    if (!slideshow) return;

    bgSlides = slideshow.querySelectorAll('.bg-slideshow__slide');
    if (bgSlides.length <= 1) return;

    // Start auto-rotation
    bgTimer = setInterval(nextSlide, BG_INTERVAL);
  }

  /**
   * Advance to the next background slide
   */
  function nextSlide() {
    if (bgSlides.length === 0) return;

    // Remove active from current
    bgSlides[currentBgIndex].classList.remove('active');

    // Move to next
    currentBgIndex = (currentBgIndex + 1) % bgSlides.length;

    // Reset animation by forcing reflow
    const nextEl = bgSlides[currentBgIndex];
    nextEl.style.animation = 'none';
    nextEl.offsetHeight; // Force reflow
    nextEl.style.animation = '';

    // Activate next
    nextEl.classList.add('active');
  }

  // --- Logo Fallback ---

  /**
   * Handle logo image load error — show text fallback
   */
  function initLogoFallback() {
    const logoImg = document.getElementById('logoImg');
    const logoContainer = document.getElementById('logoContainer');

    if (logoImg && logoContainer) {
      logoImg.addEventListener('error', () => {
        logoContainer.classList.add('no-image');
      });

      // Check if already failed (cached error)
      if (logoImg.complete && logoImg.naturalWidth === 0) {
        logoContainer.classList.add('no-image');
      }
    }
  }

  // --- Character Fallback ---

  /**
   * Handle character image load error — show SVG fallback
   */
  function initCharacterFallback() {
    const charImg = document.getElementById('characterImg');
    const charContainer = document.getElementById('characterMascot');

    if (charImg && charContainer) {
      charImg.addEventListener('error', () => {
        charContainer.classList.add('no-image');
      });

      // Check if already failed
      if (charImg.complete && charImg.naturalWidth === 0) {
        charContainer.classList.add('no-image');
      }
    }
  }

  // --- Loading Screen ---

  /**
   * Hide the loading screen with a fade transition
   */
  function hideLoading() {
    const loadingScreen = document.getElementById('loadingScreen');
    if (!loadingScreen) return;

    loadingScreen.classList.add('hidden');
    setTimeout(() => {
      loadingScreen.style.display = 'none';
    }, 800);
  }

  // --- Prevent Context Menu (Game) ---

  /**
   * Prevent right-click context menu on game elements
   */
  function preventContextMenu() {
    document.addEventListener('contextmenu', (e) => {
      // Only prevent on game elements, not on input fields
      if (!e.target.closest('input, textarea, select, a')) {
        e.preventDefault();
      }
    });
  }

  // --- Background Image Preloading ---

  /**
   * Preload background images to avoid flicker
   */
  function preloadBackgrounds() {
    return new Promise((resolve) => {
      const bgUrls = [];
      const slides = document.querySelectorAll('.bg-slideshow__slide');

      slides.forEach(slide => {
        const style = slide.style.backgroundImage;
        const match = style.match(/url\(['"]?(.+?)['"]?\)/);
        if (match && match[1]) {
          bgUrls.push(match[1]);
        }
      });

      if (bgUrls.length === 0) {
        resolve();
        return;
      }

      let loaded = 0;
      const total = bgUrls.length;

      bgUrls.forEach(url => {
        const img = new Image();
        img.onload = img.onerror = () => {
          loaded++;
          if (loaded >= total) resolve();
        };
        img.src = url;
      });

      // Timeout fallback — don't wait forever
      setTimeout(resolve, 5000);
    });
  }

  // --- Keyboard Accessibility ---

  /**
   * Add keyboard support for interactive elements
   */
  function initKeyboardSupport() {
    // Allow Enter/Space to activate buttons that are focusable
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('btn-icon')) {
        e.preventDefault();
        e.target.click();
      }
    });
  }

  // --- Main Init ---

  /**
   * Initialize the entire application
   */
  async function init() {
    // Show loading for at least LOADING_DELAY ms
    const loadStart = Date.now();

    // Init modules
    if (typeof AudioManager !== 'undefined') AudioManager.init();
    Settings.init();
    Modals.init();

    // Setup fallbacks
    initLogoFallback();
    initCharacterFallback();

    // Preload backgrounds
    await preloadBackgrounds();

    // Ensure minimum loading time
    const elapsed = Date.now() - loadStart;
    if (elapsed < LOADING_DELAY) {
      await new Promise(r => setTimeout(r, LOADING_DELAY - elapsed));
    }

    // Hide loading & start slideshow
    hideLoading();
    initSlideshow();

    // Accessibility & UX
    initKeyboardSupport();
    preventContextMenu();
    initGlobalSfx();

    // Game buttons
    initGameButtons();

    console.log('🎮 Camo Hunt! initialized successfully');
  }

  // --- Global SFX ---

  /**
   * Initialize game-related buttons
   */
  function initGameButtons() {
    // Back to menu button
    const btnBackToMenu = document.getElementById('btnBackToMenu');
    if (btnBackToMenu) {
      btnBackToMenu.addEventListener('click', () => {
        if (typeof GameEngine !== 'undefined') {
          GameEngine.resetGame();
        }
      });
    }

    // Play Again button
    const btnPlayAgain = document.getElementById('btnPlayAgain');
    if (btnPlayAgain) {
      btnPlayAgain.addEventListener('click', () => {
        if (typeof GameEngine !== 'undefined') {
          const state = GameEngine.getState();
          if (state.currentLevel) {
            GameEngine.loadLevel(state.currentLevel.levelId);
            GameEngine.startGame();
          }
        }
      });
    }

    // Back to Levels button
    const btnBackToLevels = document.getElementById('btnBackToLevels');
    if (btnBackToLevels) {
      btnBackToLevels.addEventListener('click', () => {
        if (typeof GameEngine !== 'undefined') {
          GameEngine.backToLevelSelect();
        }
      });
    }

    // Close Level Select
    const closeLevelSelect = document.getElementById('closeLevelSelect');
    if (closeLevelSelect) {
      closeLevelSelect.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') {
          Modals.close('modalLevelSelect');
        }
      });
    }
  }

  /**
   * Attach click SFX to all interactive elements
   */
  function initGlobalSfx() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('button, .btn-main, .btn-icon, .btn-signin, .btn-dm, .btn-support-link, .modal__close, .volume-control__btn, .volume-control__icon, .select-language');
      if (target && typeof AudioManager !== 'undefined') {
        AudioManager.playSfx('click');
      }
    });

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('button, .btn-main, .btn-icon, .btn-signin, .btn-dm, .btn-support-link, .modal__close, .volume-control__btn, .select-language');
      // Only play hover if moving from outside the target to inside
      if (target && e.relatedTarget && !target.contains(e.relatedTarget) && typeof AudioManager !== 'undefined') {
        AudioManager.playSfx('hover');
      }
    });
  }

  // --- Start App ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    init,
    nextSlide
  };
})();
