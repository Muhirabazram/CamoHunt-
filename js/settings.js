/* =========================================
   CAMO HUNT! — Settings Module
   Handles language and volume settings
   ========================================= */

const Settings = (() => {
  // --- Default Settings ---
  const DEFAULTS = {
    language: 'en',
    volume: 70,
    muted: false,
    sfxVolume: 80,
    sfxMuted: false
  };

  // --- Translation Data ---
  const translations = {
    en: {
      // Main Menu
      play: 'Play',
      create: 'Create',
      join: 'Join',
      leaderboard: 'Leaderboard',
      signIn: 'Sign In',

      // Bottom Icons Tooltips
      tooltipAbout: 'About',
      tooltipBug: 'Report Bug',
      tooltipSupport: 'Support Us',
      tooltipSettings: 'Settings',

      // About Modal
      aboutTitle: 'About',
      aboutP1: '<strong>Camo Hunt!</strong> is a fan-made web game inspired by the popular game <strong>Meccha Chameleon</strong>. In this game, your mission is to find hidden characters that are camouflaged within various images. Can you spot them all?',
      aboutP2: 'This project is created purely for fun and as a creative exercise. It is not intended as plagiarism or any form of infringement. All original rights belong to their respective owners.',
      aboutCreatedBy: 'Created by:',
      aboutRoleDev: '— Game Developer',
      aboutRoleArt: '— Asset Designer',

      // Report Bug Modal
      bugTitle: 'Report Bug',
      bugP1: 'Found a bug or experiencing an issue? We\'d love to hear about it so we can make the game better! 🐛',
      bugP2: 'Please take a screenshot of the bug, describe where it happened and what you were doing when it occurred. Then send it to us via Instagram DM.',
      bugDM: 'DM ME ON',

      // Support Us Modal
      supportTitle: 'Support Us',
      supportP1: 'Enjoy playing Camo Hunt? You can support the developer to keep this game running and help us create more awesome content! ☕',
      supportP2: 'Every contribution, no matter how small, means the world to us. Thank you for your generosity! 💛',

      // Settings Modal
      settingsTitle: 'Settings',
      settingsLanguage: 'Language',
      settingsMusic: 'Music',
      settingsSfx: 'SFX',

      // Toast Messages
      toastLanguageChanged: 'Language changed to English',
      toastFeatureComingSoon: 'This feature is coming soon!',
      toastSignInComingSoon: 'Sign In feature is coming soon!',

      // Loading
      loading: 'Loading Camo Hunt!...',

      // Profile
      profileTitle: 'Profile',
      lblUsername: 'Username',
      lblEmail: 'Email',
      lblCountry: 'Country',
      lblGender: 'Gender',
      lblBirthday: 'Birthday',
      lblBio: 'Bio',
      btnUpdate: 'Update',
      btnResetPass: 'Reset Password',
      btnDeleteAccount: 'Delete Account',
      btnLogout: 'Logout',
      btnChangeAvatar: 'Change Avatar',
      btnChangeBorder: 'Change Border',
      birthdayInfo: 'Birthday can only be changed once.',
      optGenderPrefer: 'Prefer not to say',
      optGenderMan: 'Man',
      optGenderGirl: 'Girl',

      // Login Warning Modal
      waitTitle: '⚠️ Wait!',
      waitDesc: 'You haven\'t logged in yet! Please log in or create an account first so your game progress, scores, and achievements can be saved to your account.',
      waitLogin: 'Login',
      waitSkip: 'Skip',
      waitNote: 'Note: Progress without an account will be lost when you close the browser.',

      // Tutorial Modal
      tutorialTitle: '📖 How to Play',
      tutorialStep1Title: 'Find Hidden Characters',
      tutorialStep1Desc: 'Look carefully at the image and find all camouflaged characters hidden within. They blend in with the background!',
      tutorialStep2Title: 'Tap to Discover',
      tutorialStep2Desc: 'When you spot a character, tap on it! Each successful find earns you 500 points.',
      tutorialStep3Title: 'Watch Your Lives',
      tutorialStep3Desc: 'Wrong taps cost a life. The harder the level, the fewer lives you have. Lose all lives and the game is over!',
      tutorialStep4Title: 'Beat the Clock',
      tutorialStep4Desc: 'Complete all 5 stages before time runs out. Finish faster for bonus points!',
      tutorialStep5Title: 'Need Help? Use Hints!',
      tutorialStep5Desc: 'Stuck? Use the Hint button for a clue about where to look, but it costs 50 points!',
      tutorialBtn: "Let's Play! 🎮",

      // Level Select Modal
      levelSelectTitle: 'Select Level'
    },
    id: {
      // Main Menu
      play: 'Main',
      create: 'Buat',
      join: 'Gabung',
      leaderboard: 'Papan Peringkat',
      signIn: 'Masuk',

      // Bottom Icons Tooltips
      tooltipAbout: 'Tentang',
      tooltipBug: 'Laporkan Bug',
      tooltipSupport: 'Dukung Kami',
      tooltipSettings: 'Pengaturan',

      // About Modal
      aboutTitle: 'Tentang',
      aboutP1: '<strong>Camo Hunt!</strong> adalah game web buatan penggemar yang terinspirasi dari game populer <strong>Meccha Chameleon</strong>. Dalam game ini, misi kamu adalah menemukan karakter tersembunyi yang berkamuflase di dalam berbagai gambar. Bisakah kamu menemukan semuanya?',
      aboutP2: 'Proyek ini dibuat murni untuk kesenangan dan sebagai latihan kreativitas. Tidak ada maksud untuk melakukan plagiarisme atau pelanggaran dalam bentuk apapun. Semua hak cipta milik pemilik aslinya masing-masing.',
      aboutCreatedBy: 'Dibuat oleh:',
      aboutRoleDev: '— Pengembang Game',
      aboutRoleArt: '— Desainer Aset',

      // Report Bug Modal
      bugTitle: 'Laporkan Bug',
      bugP1: 'Menemukan bug atau mengalami masalah? Kami ingin mendengarnya agar bisa membuat game ini lebih baik! 🐛',
      bugP2: 'Silakan ambil tangkapan layar bug-nya, jelaskan di mana bug itu terjadi dan apa yang sedang kamu lakukan saat itu. Lalu kirim ke kami melalui DM Instagram.',
      bugDM: 'DM SAYA DI',

      // Support Us Modal
      supportTitle: 'Dukung Kami',
      supportP1: 'Suka bermain Camo Hunt? Kamu bisa mendukung developer untuk menjaga game ini tetap berjalan dan membantu kami membuat konten yang lebih keren! ☕',
      supportP2: 'Setiap kontribusi, sekecil apapun, sangat berarti bagi kami. Terima kasih atas kemurahan hatimu! 💛',

      // Settings Modal
      settingsTitle: 'Pengaturan',
      settingsLanguage: 'Bahasa',
      settingsMusic: 'Musik',
      settingsSfx: 'Efek Suara',

      // Toast Messages
      toastLanguageChanged: 'Bahasa diubah ke Bahasa Indonesia',
      toastFeatureComingSoon: 'Fitur ini segera hadir!',
      toastSignInComingSoon: 'Fitur Masuk segera hadir!',

      // Loading
      loading: 'Memuat Camo Hunt!...',

      // Profile
      profileTitle: 'Profil',
      lblUsername: 'Nama Pengguna',
      lblEmail: 'Email',
      lblCountry: 'Negara',
      lblGender: 'Jenis Kelamin',
      lblBirthday: 'Tanggal Lahir',
      lblBio: 'Bio',
      btnUpdate: 'Perbarui',
      btnResetPass: 'Ganti Kata Sandi',
      btnDeleteAccount: 'Hapus Akun',
      btnLogout: 'Keluar',
      btnChangeAvatar: 'Ganti Avatar',
      btnChangeBorder: 'Ganti Bingkai',
      birthdayInfo: 'Tanggal lahir hanya bisa diubah satu kali saja.',
      optGenderPrefer: 'Memilih untuk tidak menyebutkan',
      optGenderMan: 'Laki-laki',
      optGenderGirl: 'Perempuan',

      // Login Warning Modal
      waitTitle: '⚠️ Tunggu!',
      waitDesc: 'Kamu belum masuk! Silakan masuk atau buat akun terlebih dahulu agar kemajuan permainan, skor, dan pencapaianmu bisa disimpan.',
      waitLogin: 'Masuk',
      waitSkip: 'Lewati',
      waitNote: 'Catatan: Kemajuan tanpa akun akan hilang saat kamu menutup browser.',

      // Tutorial Modal
      tutorialTitle: '📖 Cara Bermain',
      tutorialStep1Title: 'Temukan Karakter Tersembunyi',
      tutorialStep1Desc: 'Perhatikan gambar dengan seksama dan temukan semua karakter tersembunyi yang berkamuflase. Mereka menyatu dengan latar belakang!',
      tutorialStep2Title: 'Ketuk untuk Menemukan',
      tutorialStep2Desc: 'Ketika kamu melihat karakter, ketuk di atasnya! Setiap penemuan yang berhasil memberimu 500 poin.',
      tutorialStep3Title: 'Jaga Nyawamu',
      tutorialStep3Desc: 'Ketukan yang salah mengurangi nyawa. Semakin sulit levelnya, semakin sedikit nyawamu. Kehabisan nyawa = game over!',
      tutorialStep4Title: 'Kalahkan Waktu',
      tutorialStep4Desc: 'Selesaikan semua 5 tahap sebelum waktu habis. Selesai lebih cepat untuk poin bonus!',
      tutorialStep5Title: 'Butuh Bantuan? Gunakan Hint!',
      tutorialStep5Desc: 'Kesulitan? Gunakan tombol Hint untuk petunjuk tentang di mana mencari, tapi biayanya 50 poin!',
      tutorialBtn: 'Ayo Main! 🎮',

      // Level Select Modal
      levelSelectTitle: 'Pilih Level'
    }
  };

  // --- State ---
  let currentSettings = { ...DEFAULTS };

  // --- Private Methods ---

  /**
   * Load settings from localStorage
   */
  function loadSettings() {
    try {
      const saved = localStorage.getItem('camoHunt_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        currentSettings = { ...DEFAULTS, ...parsed };
      }
    } catch (e) {
      console.warn('Failed to load settings:', e);
      currentSettings = { ...DEFAULTS };
    }
  }

  /**
   * Save settings to localStorage
   */
  function saveSettings() {
    try {
      localStorage.setItem('camoHunt_settings', JSON.stringify(currentSettings));
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  }

  /**
   * Apply language to the UI
   */
  function applyLanguage(lang) {
    const t = translations[lang];
    if (!t) return;

    // Main Menu Buttons
    const btnPlay = document.getElementById('btnPlay');
    const btnCreate = document.getElementById('btnCreate');
    const btnJoin = document.getElementById('btnJoin');
    const btnLeaderboard = document.getElementById('btnLeaderboard');
    const btnSignIn = document.getElementById('btnSignIn');

    if (btnPlay) btnPlay.textContent = t.play;
    if (btnCreate) btnCreate.textContent = t.create;
    if (btnJoin) btnJoin.textContent = t.join;
    if (btnLeaderboard) btnLeaderboard.textContent = t.leaderboard;
    if (btnSignIn) {
      if (typeof Auth !== 'undefined' && Auth.getCurrentUser && Auth.getCurrentUser()) {
        Auth.updateAuthUI(Auth.getCurrentUser());
      } else {
        btnSignIn.innerHTML = `<span>${t.signIn}</span><span class="btn-signin__icon">👤</span>`;
      }
    }

    // Tooltips
    const btnAbout = document.getElementById('btnAbout');
    const btnBug = document.getElementById('btnBug');
    const btnSupport = document.getElementById('btnSupport');
    const btnSettings = document.getElementById('btnSettings');

    if (btnAbout) btnAbout.setAttribute('data-tooltip', t.tooltipAbout);
    if (btnBug) btnBug.setAttribute('data-tooltip', t.tooltipBug);
    if (btnSupport) btnSupport.setAttribute('data-tooltip', t.tooltipSupport);
    if (btnSettings) btnSettings.setAttribute('data-tooltip', t.tooltipSettings);

    // About Modal
    const aboutTitle = document.querySelector('#modalAbout .modal__title');
    const aboutBody = document.querySelector('#modalAbout .modal__body');
    if (aboutTitle) aboutTitle.textContent = t.aboutTitle;
    if (aboutBody) {
      aboutBody.innerHTML = `
        <p>${t.aboutP1}</p>
        <p>${t.aboutP2}</p>
        <div class="about-credits">
          <div class="about-credits__title">${t.aboutCreatedBy}</div>
          <div class="about-credits__person">
            🎮 <a href="https://instagram.com/muhirabazram" target="_blank" rel="noopener">@muhirabazram</a> 
            <span style="opacity: 0.7;">${t.aboutRoleDev}</span>
          </div>
          <div class="about-credits__person">
            🎨 <a href="#" target="_blank" rel="noopener">@temansaya</a> 
            <span style="opacity: 0.7;">${t.aboutRoleArt}</span>
          </div>
        </div>
        <div class="about-socials">
          <a href="https://instagram.com/muhirabazram" target="_blank" rel="noopener" aria-label="Instagram">📸</a>
          <a href="#" target="_blank" rel="noopener" aria-label="GitHub">💻</a>
          <a href="#" target="_blank" rel="noopener" aria-label="YouTube">🎬</a>
        </div>
      `;
    }

    // Report Bug Modal
    const bugTitle = document.querySelector('#modalBug .modal__title');
    const bugBody = document.querySelector('#modalBug .modal__body');
    if (bugTitle) bugTitle.textContent = t.bugTitle;
    if (bugBody) {
      bugBody.innerHTML = `
        <p>${t.bugP1}</p>
        <p>${t.bugP2}</p>
        <div class="bug-cta">
          <a href="https://instagram.com/muhirabazram" target="_blank" rel="noopener" class="btn-dm">
            ${t.bugDM}
            <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
            </svg>
          </a>
        </div>
      `;
    }

    // Support Us Modal
    const supportTitle = document.querySelector('#modalSupport .modal__title');
    const supportBody = document.querySelector('#modalSupport .modal__body');
    if (supportTitle) supportTitle.textContent = t.supportTitle;
    if (supportBody) {
      supportBody.innerHTML = `
        <p>${t.supportP1}</p>
        <p>${t.supportP2}</p>
        <div class="support-links">
          <a href="https://saweria.co/muhirabazram" target="_blank" rel="noopener" class="btn-support-link btn-support-link--saweria">🎁 Saweria</a>
        </div>
      `;
    }

    // Settings Modal
    const settingsTitle = document.querySelector('#modalSettings .modal__title');
    const settingsItems = document.querySelectorAll('#modalSettings .setting-item');

    if (settingsTitle) settingsTitle.textContent = t.settingsTitle;
    if (settingsItems[0]) settingsItems[0].querySelector('.setting-item__label').textContent = t.settingsLanguage;
    if (settingsItems[1]) settingsItems[1].querySelector('.setting-item__label').textContent = t.settingsMusic;
    if (settingsItems[2]) settingsItems[2].querySelector('.setting-item__label').textContent = t.settingsSfx;

    // Login Warning Modal
    const waitTitle = document.querySelector('#modalLoginWarning .modal__title');
    if (waitTitle) waitTitle.textContent = t.waitTitle;
    const waitBody = document.querySelector('#modalLoginWarning .modal__body');
    if (waitBody) {
      waitBody.innerHTML = `
        <p style="color:white; font-size:16px; line-height:1.8; margin-bottom:24px;">
          ${t.waitDesc}
        </p>
        <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
          <button class="btn-auth-submit" id="btnWarningLogin" style="width:auto; padding:12px 30px; font-size:18px;">${t.waitLogin}</button>
          <button class="btn-auth-submit" id="btnWarningSkip" style="width:auto; padding:12px 30px; font-size:18px; background:linear-gradient(180deg,#888,#555);">${t.waitSkip}</button>
        </div>
        <p style="color:rgba(255,255,255,0.5); font-size:12px; margin-top:16px;">
          ${t.waitNote}
        </p>
      `;
      const newBtnLogin = document.getElementById('btnWarningLogin');
      const newBtnSkip = document.getElementById('btnWarningSkip');
      if (newBtnLogin) newBtnLogin.addEventListener('click', () => {
        Modals.close('modalLoginWarning');
        Modals.open('modalSignIn');
      });
      if (newBtnSkip) newBtnSkip.addEventListener('click', () => {
        Modals.close('modalLoginWarning');
        Modals.open('modalTutorial');
      });
    }

    // Tutorial Modal
    const tutTitle = document.querySelector('#modalTutorial .modal__title');
    if (tutTitle) tutTitle.textContent = t.tutorialTitle;
    const tutorialSteps = document.querySelectorAll('#modalTutorial .tutorial-step');
    if (tutorialSteps[0]) {
      tutorialSteps[0].querySelector('strong').textContent = t.tutorialStep1Title;
      tutorialSteps[0].querySelector('p').textContent = t.tutorialStep1Desc;
    }
    if (tutorialSteps[1]) {
      tutorialSteps[1].querySelector('strong').textContent = t.tutorialStep2Title;
      tutorialSteps[1].querySelector('p').textContent = t.tutorialStep2Desc;
    }
    if (tutorialSteps[2]) {
      tutorialSteps[2].querySelector('strong').textContent = t.tutorialStep3Title;
      tutorialSteps[2].querySelector('p').textContent = t.tutorialStep3Desc;
    }
    if (tutorialSteps[3]) {
      tutorialSteps[3].querySelector('strong').textContent = t.tutorialStep4Title;
      tutorialSteps[3].querySelector('p').textContent = t.tutorialStep4Desc;
    }
    if (tutorialSteps[4]) {
      tutorialSteps[4].querySelector('strong').textContent = t.tutorialStep5Title;
      tutorialSteps[4].querySelector('p').textContent = t.tutorialStep5Desc;
    }
    const btnTutorialDone = document.getElementById('btnTutorialDone');
    if (btnTutorialDone) btnTutorialDone.textContent = t.tutorialBtn;

    // Level Select Modal
    const lsTitle = document.querySelector('#modalLevelSelect .modal__title');
    if (lsTitle) lsTitle.textContent = t.levelSelectTitle;

    // Update HTML lang attribute
    document.documentElement.lang = lang === 'id' ? 'id' : 'en';

    // Profile Modal
    const profileTitle = document.querySelector('#modalProfile .modal__title');
    if (profileTitle) profileTitle.textContent = t.profileTitle;
    
    const els = {
      lblUsername: document.getElementById('lblUsername'),
      lblEmail: document.getElementById('lblEmail'),
      lblCountry: document.getElementById('lblCountry'),
      lblGender: document.getElementById('lblGender'),
      lblBirthday: document.getElementById('lblBirthday'),
      lblBio: document.getElementById('lblBio'),
      btnUpdateProfile: document.getElementById('btnUpdateProfile'),
      btnResetPassword: document.getElementById('btnResetPassword'),
      btnDeleteAccount: document.getElementById('btnDeleteAccount'),
      btnLogout: document.getElementById('btnLogout'),
      btnChangeAvatar: document.getElementById('btnChangeAvatar'),
      btnChangeBorder: document.getElementById('btnChangeBorder'),
      optGenderPrefer: document.getElementById('optGenderPrefer'),
      optGenderMan: document.getElementById('optGenderMan'),
      optGenderGirl: document.getElementById('optGenderGirl')
    };
    
    if (els.lblUsername) els.lblUsername.textContent = t.lblUsername;
    if (els.lblEmail) els.lblEmail.textContent = t.lblEmail;
    if (els.lblCountry) els.lblCountry.textContent = t.lblCountry;
    if (els.lblGender) els.lblGender.textContent = t.lblGender;
    if (els.lblBirthday) els.lblBirthday.textContent = t.lblBirthday;
    if (els.lblBio) els.lblBio.textContent = t.lblBio;
    if (els.btnUpdateProfile) els.btnUpdateProfile.textContent = t.btnUpdate;
    if (els.btnResetPassword) els.btnResetPassword.textContent = t.btnResetPass;
    if (els.btnDeleteAccount) els.btnDeleteAccount.textContent = t.btnDeleteAccount;
    if (els.btnLogout) els.btnLogout.textContent = t.btnLogout;
    if (els.btnChangeAvatar) els.btnChangeAvatar.textContent = t.btnChangeAvatar;
    if (els.btnChangeBorder) els.btnChangeBorder.textContent = t.btnChangeBorder;
    if (els.optGenderPrefer) els.optGenderPrefer.textContent = t.optGenderPrefer;
    if (els.optGenderMan) els.optGenderMan.textContent = t.optGenderMan;
    if (els.optGenderGirl) els.optGenderGirl.textContent = t.optGenderGirl;

    // Trigger profile update to refresh birthday info text if available
    if (typeof Profile !== 'undefined' && Profile.refreshTranslation) {
      Profile.refreshTranslation(t);
    }
  }

  /**
   * Update volume icon based on volume level
   */
  function updateVolumeIcon() {
    const icon = document.getElementById('volumeIcon');
    if (!icon) return;

    if (currentSettings.muted || currentSettings.volume === 0) {
      icon.textContent = '🔇';
    } else if (currentSettings.volume < 30) {
      icon.textContent = '🔈';
    } else if (currentSettings.volume < 70) {
      icon.textContent = '🔉';
    } else {
      icon.textContent = '🔊';
    }
  }

  /**
   * Update the volume slider fill visual
   */
  function updateSliderFill(slider) {
    if (!slider) return;
    const value = slider.value;
    const percent = value + '%';
    slider.style.background = `linear-gradient(to right, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.7) ${percent}, rgba(255,255,255,0.2) ${percent}, rgba(255,255,255,0.2) 100%)`;
  }

  // --- Public Methods ---

  /**
   * Initialize settings module
   */
  function init() {
    loadSettings();

    // Language dropdown
    const langSelect = document.getElementById('settingLanguage');
    if (langSelect) {
      langSelect.value = currentSettings.language;
      langSelect.addEventListener('change', (e) => {
        currentSettings.language = e.target.value;
        saveSettings();
        applyLanguage(currentSettings.language);
        const t = translations[currentSettings.language];
        if (typeof Modals !== 'undefined' && Modals.showToast) {
          Modals.showToast(t.toastLanguageChanged);
        }
      });
    }

    // Volume slider
    const volumeSlider = document.getElementById('volumeSlider');
    if (volumeSlider) {
      volumeSlider.value = currentSettings.muted ? 0 : currentSettings.volume;
      updateSliderFill(volumeSlider);

      volumeSlider.addEventListener('input', (e) => {
        currentSettings.volume = parseInt(e.target.value);
        currentSettings.muted = currentSettings.volume === 0;
        saveSettings();
        updateVolumeIcon();
        updateSliderFill(volumeSlider);
        // Sync with AudioManager
        if (typeof AudioManager !== 'undefined') {
          AudioManager.setBgmVolume(currentSettings.volume);
        }
      });
    }

    // Volume buttons
    const volumeDown = document.getElementById('volumeDown');
    const volumeUp = document.getElementById('volumeUp');

    if (volumeDown) {
      volumeDown.addEventListener('click', () => {
        currentSettings.volume = Math.max(0, currentSettings.volume - 10);
        currentSettings.muted = currentSettings.volume === 0;
        if (volumeSlider) {
          volumeSlider.value = currentSettings.volume;
          updateSliderFill(volumeSlider);
        }
        saveSettings();
        updateVolumeIcon();
        if (typeof AudioManager !== 'undefined') {
          AudioManager.setBgmVolume(currentSettings.volume);
        }
      });
    }

    if (volumeUp) {
      volumeUp.addEventListener('click', () => {
        currentSettings.volume = Math.min(100, currentSettings.volume + 10);
        currentSettings.muted = false;
        if (volumeSlider) {
          volumeSlider.value = currentSettings.volume;
          updateSliderFill(volumeSlider);
        }
        saveSettings();
        updateVolumeIcon();
        if (typeof AudioManager !== 'undefined') {
          AudioManager.setBgmVolume(currentSettings.volume);
        }
      });
    }

    // Mute/Unmute toggle
    const volumeIcon = document.getElementById('volumeIcon');
    if (volumeIcon) {
      volumeIcon.addEventListener('click', () => {
        currentSettings.muted = !currentSettings.muted;
        if (volumeSlider) {
          volumeSlider.value = currentSettings.muted ? 0 : currentSettings.volume;
          updateSliderFill(volumeSlider);
        }
        saveSettings();
        updateVolumeIcon();
        if (typeof AudioManager !== 'undefined') {
          AudioManager.setBgmMuted(currentSettings.muted);
        }
      });
    }

    // --- SFX Volume Controls ---
    const sfxSlider = document.getElementById('sfxVolumeSlider');
    const sfxIcon = document.getElementById('sfxVolumeIcon');
    const sfxDown = document.getElementById('sfxVolumeDown');
    const sfxUp = document.getElementById('sfxVolumeUp');

    function updateSfxIcon() {
      if (!sfxIcon) return;
      if (currentSettings.sfxMuted || currentSettings.sfxVolume === 0) {
        sfxIcon.textContent = '🔕';
      } else {
        sfxIcon.textContent = '🔔';
      }
    }

    if (sfxSlider) {
      sfxSlider.value = currentSettings.sfxMuted ? 0 : currentSettings.sfxVolume;
      updateSliderFill(sfxSlider);

      sfxSlider.addEventListener('input', (e) => {
        currentSettings.sfxVolume = parseInt(e.target.value);
        currentSettings.sfxMuted = currentSettings.sfxVolume === 0;
        saveSettings();
        updateSfxIcon();
        updateSliderFill(sfxSlider);
        if (typeof AudioManager !== 'undefined') {
          AudioManager.setSfxVolume(currentSettings.sfxVolume);
        }
      });
    }

    if (sfxDown) {
      sfxDown.addEventListener('click', () => {
        currentSettings.sfxVolume = Math.max(0, currentSettings.sfxVolume - 10);
        currentSettings.sfxMuted = currentSettings.sfxVolume === 0;
        if (sfxSlider) { sfxSlider.value = currentSettings.sfxVolume; updateSliderFill(sfxSlider); }
        saveSettings();
        updateSfxIcon();
        if (typeof AudioManager !== 'undefined') AudioManager.setSfxVolume(currentSettings.sfxVolume);
      });
    }

    if (sfxUp) {
      sfxUp.addEventListener('click', () => {
        currentSettings.sfxVolume = Math.min(100, currentSettings.sfxVolume + 10);
        currentSettings.sfxMuted = false;
        if (sfxSlider) { sfxSlider.value = currentSettings.sfxVolume; updateSliderFill(sfxSlider); }
        saveSettings();
        updateSfxIcon();
        if (typeof AudioManager !== 'undefined') AudioManager.setSfxVolume(currentSettings.sfxVolume);
      });
    }

    if (sfxIcon) {
      sfxIcon.addEventListener('click', () => {
        currentSettings.sfxMuted = !currentSettings.sfxMuted;
        if (sfxSlider) { sfxSlider.value = currentSettings.sfxMuted ? 0 : currentSettings.sfxVolume; updateSliderFill(sfxSlider); }
        saveSettings();
        updateSfxIcon();
        if (typeof AudioManager !== 'undefined') AudioManager.setSfxMuted(currentSettings.sfxMuted);
      });
    }

    // Apply initial states
    applyLanguage(currentSettings.language);
    updateVolumeIcon();
    updateSfxIcon();
  }

  /**
   * Get a translation string by key
   */
  function t(key) {
    const lang = currentSettings.language || 'en';
    return translations[lang][key] || translations['en'][key] || key;
  }

  /**
   * Get current settings
   */
  function get() {
    return { ...currentSettings };
  }

  return {
    init,
    t,
    get
  };
})();
