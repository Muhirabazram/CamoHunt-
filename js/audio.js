/* =========================================
   CAMO HUNT! — Audio Manager
   Handles background music (BGM) and
   sound effects (SFX) playback
   ========================================= */

const AudioManager = (() => {
  // --- BGM Track List ---
  const bgmTracks = [
    'assets/audio/Komiku_-_02_-_Poupis_Theme(chosic.com).mp3',
    'assets/audio/Komiku_-_04_-_Shopping_List(chosic.com).mp3',
    'assets/audio/Lucas_Gonze_-_07_-_Frog_In_The_Well(chosic.com).mp3',
    'assets/audio/TRG_Banks_-_Charles_Hawtrey(chosic.com).mp3'
  ];

  // --- SFX Registry ---
  // User will add their own SFX files to assets/audio/sfx/
  // Then update these paths accordingly
  const sfxFiles = {
    click: 'assets/audio/sfx/click.mp3',       // Button click sound
    hover: 'assets/audio/sfx/hover.mp3',        // Button hover sound (optional)
    modalOpen: 'assets/audio/sfx/modal-open.mp3',  // Modal open sound (optional)
    modalClose: 'assets/audio/sfx/modal-close.mp3' // Modal close sound (optional)
  };

  // --- State ---
  let bgmAudio = null;
  let shuffledQueue = [];
  let currentIndex = 0;
  let isBgmPlaying = false;
  let hasUserInteracted = false;

  let bgmVolume = 0.7;    // 0 to 1
  let sfxVolume = 0.8;    // 0 to 1
  let isBgmMuted = false;
  let isSfxMuted = false;

  // SFX audio pool (for overlapping sounds)
  const sfxPool = [];
  const MAX_SFX_POOL = 6;

  // --- Private Methods ---

  /**
   * Shuffle array (Fisher-Yates)
   */
  function shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Build a new shuffled BGM queue
   */
  function buildQueue() {
    shuffledQueue = shuffleArray(bgmTracks);
    currentIndex = 0;
  }

  /**
   * Play the next BGM track
   */
  function playNextBgm() {
    if (shuffledQueue.length === 0) buildQueue();
    if (currentIndex >= shuffledQueue.length) buildQueue();

    const trackUrl = shuffledQueue[currentIndex];
    currentIndex++;

    if (!bgmAudio) {
      bgmAudio = new Audio();
      bgmAudio.loop = false;
      bgmAudio.addEventListener('ended', () => playNextBgm());
      bgmAudio.addEventListener('error', (e) => {
        console.warn('BGM error, skipping:', trackUrl);
        setTimeout(() => playNextBgm(), 500);
      });
    }

    bgmAudio.src = trackUrl;
    bgmAudio.volume = isBgmMuted ? 0 : bgmVolume;

    const playPromise = bgmAudio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        isBgmPlaying = true;
        console.log('🎵 Now playing:', trackUrl.split('/').pop());
      }).catch(err => {
        console.log('BGM autoplay blocked, waiting for interaction...');
        isBgmPlaying = false;
      });
    }
  }

  /**
   * Attempt to start BGM on first user interaction
   */
  function onFirstInteraction() {
    if (!hasUserInteracted) {
      hasUserInteracted = true;
      if (!isBgmPlaying) {
        playNextBgm();
      }
      // Clean up listeners
      document.removeEventListener('click', onFirstInteraction);
      document.removeEventListener('touchstart', onFirstInteraction);
      document.removeEventListener('touchend', onFirstInteraction);
      document.removeEventListener('keydown', onFirstInteraction);
    }
  }

  /**
   * Get an available audio element from the SFX pool
   */
  function getSfxAudio() {
    // Find one that's not playing
    for (const a of sfxPool) {
      if (a.paused || a.ended) return a;
    }
    // Create new if pool not full
    if (sfxPool.length < MAX_SFX_POOL) {
      const a = new Audio();
      sfxPool.push(a);
      return a;
    }
    // Reuse the oldest
    return sfxPool[0];
  }

  // --- Public Methods ---

  /**
   * Initialize audio manager
   */
  function init() {
    buildQueue();

    // Load saved settings
    try {
      const saved = localStorage.getItem('camoHunt_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.volume === 'number') {
          bgmVolume = parsed.volume / 100;
        }
        if (typeof parsed.muted === 'boolean') {
          isBgmMuted = parsed.muted;
        }
        if (typeof parsed.sfxVolume === 'number') {
          sfxVolume = parsed.sfxVolume / 100;
        }
        if (typeof parsed.sfxMuted === 'boolean') {
          isSfxMuted = parsed.sfxMuted;
        }
      }
    } catch (e) { /* ignore */ }

    // Try to autoplay immediately
    playNextBgm();

    // Fallback: play on first interaction if autoplay was blocked
    document.addEventListener('click', onFirstInteraction);
    document.addEventListener('touchstart', onFirstInteraction);
    document.addEventListener('touchend', onFirstInteraction);
    document.addEventListener('keydown', onFirstInteraction);

    // Handle tab visibility (pause when backgrounded, resume when active)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (bgmAudio && !bgmAudio.paused) {
          bgmAudio.pause();
        }
      } else {
        // Only resume if it was intended to be playing
        if (isBgmPlaying && bgmAudio && bgmAudio.paused && !isBgmMuted) {
          bgmAudio.play().catch(() => {});
        }
      }
    });
  }

  /**
   * Play a sound effect by name
   * @param {string} name - SFX name from sfxFiles registry
   */
  function playSfx(name) {
    if (isSfxMuted) return;

    const src = sfxFiles[name];
    if (!src) return;

    const audio = getSfxAudio();
    audio.src = src;
    audio.volume = sfxVolume;
    audio.currentTime = 0;
    audio.play().catch(() => {
      // SFX play failed silently
    });
  }

  /**
   * Set BGM volume (0-100)
   */
  function setBgmVolume(vol) {
    bgmVolume = Math.max(0, Math.min(1, vol / 100));
    isBgmMuted = bgmVolume === 0;
    if (bgmAudio) {
      bgmAudio.volume = isBgmMuted ? 0 : bgmVolume;
    }
  }

  /**
   * Set SFX volume (0-100)
   */
  function setSfxVolume(vol) {
    sfxVolume = Math.max(0, Math.min(1, vol / 100));
    isSfxMuted = sfxVolume === 0;
  }

  /**
   * Set BGM muted state
   */
  function setBgmMuted(muted) {
    isBgmMuted = muted;
    if (bgmAudio) {
      bgmAudio.volume = isBgmMuted ? 0 : bgmVolume;
    }
  }

  /**
   * Set SFX muted state
   */
  function setSfxMuted(muted) {
    isSfxMuted = muted;
  }

  /**
   * Pause BGM
   */
  function pause() {
    if (bgmAudio && isBgmPlaying) {
      bgmAudio.pause();
      isBgmPlaying = false;
    }
  }

  /**
   * Resume BGM
   */
  function resume() {
    if (bgmAudio && !isBgmPlaying) {
      bgmAudio.play().then(() => { isBgmPlaying = true; }).catch(() => {});
    }
  }

  /**
   * Skip to next BGM track
   */
  function skip() {
    playNextBgm();
  }

  /**
   * Get current state
   */
  function getState() {
    return {
      isBgmPlaying,
      isBgmMuted,
      isSfxMuted,
      bgmVolume,
      sfxVolume,
      hasUserInteracted
    };
  }

  return {
    init,
    playSfx,
    setBgmVolume,
    setSfxVolume,
    setBgmMuted,
    setSfxMuted,
    pause,
    resume,
    skip,
    getState
  };
})();
