/* =========================================
   CAMO HUNT! — Game Engine
   Handles gameplay, level loading, scoring,
   lives system, stage progression, and win/lose
   ========================================= */

const GameEngine = (() => {
  // --- Config ---
  const CLICK_TOLERANCE = 5;
  const TOTAL_STAGES = 5;

  // --- Level Config (from design docs) ---
  const levelConfig = {
    easy:      { lives: 5, time: 900,  characters: 2 }, // 15 min = 900 sec
    medium:    { lives: 4, time: 600,  characters: 3 }, // 10 min = 600 sec
    hard:      { lives: 3, time: 420,  characters: 4 }, // 7 min = 420 sec
    impossible:{ lives: 2, time: 300,  characters: 5 }  // 5 min = 300 sec
  };

  // --- State ---
  let currentLevel = null;
  let gameState = 'idle'; // idle, playing, paused, stageComplete, won, lost
  let score = 0;
  let lives = 0;
  let maxLives = 0;
  let timeLeft = 0;
  let maxTime = 0;
  let timerInterval = null;
  let currentStage = 1;
  let stagesCompleted = 0;
  let foundCharacters = [];
  let totalCharacters = 0;
  let stageScore = 0;
  let totalStagesScore = 0;
  let startTime = 0;
  let totalTimeTaken = 0;

  // --- DOM Elements ---
  let gameScreen = null;
  let gameImage = null;
  let timerDisplay = null;
  let scoreDisplay = null;
  let livesDisplay = null;
  let stageDisplay = null;
  let foundDisplay = null;
  let hintButton = null;
  let pauseButton = null;

  // --- Level Data ---
  let levels = [];

  // Default levels with correct structure
  const defaultLevels = [
    {
      levelId: 1,
      name: "Playroom",
      difficulty: "easy",
      image: "assets/game/images/level-1.jpg",
      // 5 stages, each with different character positions
      stages: [
        { characters: [{ id: "c1", x: 45, y: 60, size: 5 }, { id: "c2", x: 72, y: 35, size: 4 }] },
        { characters: [{ id: "c1", x: 30, y: 45, size: 5 }, { id: "c2", x: 65, y: 70, size: 4 }] },
        { characters: [{ id: "c1", x: 55, y: 55, size: 5 }, { id: "c2", x: 20, y: 30, size: 4 }] },
        { characters: [{ id: "c1", x: 40, y: 40, size: 5 }, { id: "c2", x: 75, y: 65, size: 4 }] },
        { characters: [{ id: "c1", x: 60, y: 50, size: 5 }, { id: "c2", x: 35, y: 75, size: 4 }] }
      ]
    },
    {
      levelId: 2,
      name: "Forest",
      difficulty: "medium",
      image: "assets/game/images/level-2.jpg",
      stages: [
        { characters: [{ id: "c1", x: 35, y: 45, size: 4 }, { id: "c2", x: 68, y: 72, size: 4 }, { id: "c3", x: 52, y: 28, size: 4 }] },
        { characters: [{ id: "c1", x: 25, y: 55, size: 4 }, { id: "c2", x: 58, y: 62, size: 4 }, { id: "c3", x: 78, y: 38, size: 4 }] },
        { characters: [{ id: "c1", x: 45, y: 35, size: 4 }, { id: "c2", x: 30, y: 68, size: 4 }, { id: "c3", x: 65, y: 55, size: 4 }] },
        { characters: [{ id: "c1", x: 55, y: 42, size: 4 }, { id: "c2", x: 40, y: 75, size: 4 }, { id: "c3", x: 70, y: 30, size: 4 }] },
        { characters: [{ id: "c1", x: 38, y: 58, size: 4 }, { id: "c2", x: 62, y: 45, size: 4 }, { id: "c3", x: 48, y: 80, size: 4 }] }
      ]
    },
    {
      levelId: 3,
      name: "City",
      difficulty: "hard",
      image: "assets/game/images/level-3.jpg",
      stages: [
        { characters: [{ id: "c1", x: 42, y: 58, size: 4 }, { id: "c2", x: 75, y: 42, size: 4 }, { id: "c3", x: 25, y: 72, size: 4 }, { id: "c4", x: 58, y: 25, size: 4 }] },
        { characters: [{ id: "c1", x: 35, y: 48, size: 4 }, { id: "c2", x: 68, y: 55, size: 4 }, { id: "c3", x: 45, y: 68, size: 4 }, { id: "c4", x: 80, y: 35, size: 4 }] },
        { characters: [{ id: "c1", x: 50, y: 40, size: 4 }, { id: "c2", x: 30, y: 65, size: 4 }, { id: "c3", x: 70, y: 50, size: 4 }, { id: "c4", x: 55, y: 78, size: 4 }] },
        { characters: [{ id: "c1", x: 38, y: 52, size: 4 }, { id: "c2", x: 62, y: 38, size: 4 }, { id: "c3", x: 48, y: 72, size: 4 }, { id: "c4", x: 78, y: 60, size: 4 }] },
        { characters: [{ id: "c1", x: 45, y: 45, size: 4 }, { id: "c2", x: 55, y: 62, size: 4 }, { id: "c3", x: 35, y: 78, size: 4 }, { id: "c4", x: 72, y: 28, size: 4 }] }
      ]
    },
    {
      levelId: 4,
      name: "Impossible",
      difficulty: "impossible",
      image: "assets/game/images/level-4.jpg",
      stages: [
        { characters: [{ id: "c1", x: 32, y: 42, size: 4 }, { id: "c2", x: 58, y: 55, size: 4 }, { id: "c3", x: 75, y: 35, size: 4 }, { id: "c4", x: 45, y: 68, size: 4 }, { id: "c5", x: 62, y: 78, size: 4 }] },
        { characters: [{ id: "c1", x: 40, y: 38, size: 4 }, { id: "c2", x: 65, y: 48, size: 4 }, { id: "c3", x: 28, y: 62, size: 4 }, { id: "c4", x: 55, y: 72, size: 4 }, { id: "c5", x: 78, y: 58, size: 4 }] },
        { characters: [{ id: "c1", x: 48, y: 45, size: 4 }, { id: "c2", x: 35, y: 58, size: 4 }, { id: "c3", x: 68, y: 42, size: 4 }, { id: "c4", x: 52, y: 75, size: 4 }, { id: "c5", x: 82, y: 65, size: 4 }] },
        { characters: [{ id: "c1", x: 42, y: 52, size: 4 }, { id: "c2", x: 58, y: 38, size: 4 }, { id: "c3", x: 35, y: 72, size: 4 }, { id: "c4", x: 72, y: 55, size: 4 }, { id: "c5", x: 55, y: 82, size: 4 }] },
        { characters: [{ id: "c1", x: 45, y: 42, size: 4 }, { id: "c2", x: 62, y: 55, size: 4 }, { id: "c3", x: 38, y: 68, size: 4 }, { id: "c4", x: 75, y: 45, size: 4 }, { id: "c5", x: 52, y: 78, size: 4 }] }
      ]
    }
  ];

  // --- Private Methods ---

  /**
   * Load levels from JSON file
   */
  async function loadLevelsFromJSON() {
    try {
      const response = await fetch('assets/game/levels.json');
      if (response.ok) {
        const data = await response.json();
        if (data.levels && Array.isArray(data.levels)) {
          levels = data.levels;
          console.log('📦 Levels loaded from JSON:', levels.length);
          return;
        }
      }
    } catch (error) {
      console.warn('Failed to load levels from JSON:', error);
    }
    levels = defaultLevels;
    console.log('📦 Using default levels:', levels.length);
  }

  /**
   * Initialize game screen DOM elements
   */
  function initDOM() {
    gameScreen = document.getElementById('gameScreen');
    gameImage = document.getElementById('gameImage');
    timerDisplay = document.querySelector('.timer-value');
    scoreDisplay = document.getElementById('gameScore');
    livesDisplay = document.getElementById('gameLives');
    stageDisplay = document.getElementById('gameStage');
    foundDisplay = document.getElementById('gameFound');
    hintButton = document.getElementById('btnHint');
    pauseButton = document.getElementById('btnPause');
  }

  /**
   * Load a level by ID
   */
  function loadLevel(levelId) {
    currentLevel = levels.find(l => l.levelId === levelId);
    if (!currentLevel) {
      console.error('Level not found:', levelId);
      return false;
    }

    // Get level config
    const config = levelConfig[currentLevel.difficulty] || levelConfig.easy;

    // Reset all state
    score = 0;
    totalStagesScore = 0;
    lives = config.lives;
    maxLives = config.lives;
    timeLeft = config.time;
    maxTime = config.time;
    currentStage = 1;
    stagesCompleted = 0;
    foundCharacters = [];
    totalCharacters = config.characters;
    stageScore = 0;
    startTime = Date.now();
    totalTimeTaken = 0;
    gameState = 'idle';

    // Sembunyikan result screen jika masih aktif
    const resultScreen = document.getElementById('gameResult');
    if (resultScreen) resultScreen.classList.remove('active');

    // Update game UI
    updateLevelUI();

    return true;
  }

  /**
   * Update level info in UI
   */
  function updateLevelUI() {
    const gameLevelName = document.getElementById('gameLevelName');
    const gameDifficulty = document.getElementById('gameDifficulty');
    const gameImageEl = document.getElementById('gameImage');

    if (gameLevelName) gameLevelName.textContent = currentLevel.name;
    if (gameDifficulty) {
      const diffText = currentLevel.difficulty.charAt(0).toUpperCase() + currentLevel.difficulty.slice(1);
      gameDifficulty.textContent = diffText;
    }
    if (gameImageEl) gameImageEl.src = currentLevel.image;
  }

  /**
   * Start the game
   */
  function startGame() {
    if (!currentLevel) return;

    // Sembunyikan result screen jika masih aktif
    const resultScreen = document.getElementById('gameResult');
    if (resultScreen) resultScreen.classList.remove('active');

    // Hapus karakter lama
    const container = document.getElementById('gameImageContainer');
    if (container) {
      container.querySelectorAll('.game-character').forEach(el => el.remove());
    }

    gameState = 'playing';
    updateUI();
    startTimer();

    // Show game screen
    if (gameScreen) {
      gameScreen.classList.add('active');
    }

    // Mulai stage pertama dan render karakter
    startStage();

    console.log(`🎮 Game started: ${currentLevel.name} - Stage ${currentStage}`);
  }

  /**
   * Start a new stage
   */
  function startStage() {
    if (!currentLevel) return;

    // Get characters for current stage
    const stageData = currentLevel.stages[currentStage - 1];
    if (!stageData) {
      // No more stages - player won!
      endGame(true);
      return;
    }

    foundCharacters = [];
    totalCharacters = stageData.characters.length;
    stageScore = 0;
    gameState = 'playing';

    updateUI();

    // Render karakter placeholder
    setTimeout(() => renderCharacters(), 100);

    console.log(`📍 Stage ${currentStage} started - Find ${totalCharacters} characters`);
  }

  /**
   * Render karakter placeholder di layar game
   */
  function renderCharacters() {
    const container = document.getElementById('gameImageContainer');
    if (!container) return;

    // Hapus karakter lama
    container.querySelectorAll('.game-character').forEach(el => el.remove());

    // Ambil data stage saat ini
    const stageData = currentLevel.stages[currentStage - 1];
    if (!stageData) return;

    // Gambar setiap karakter
    stageData.characters.forEach((char, index) => {
      if (foundCharacters.includes(char.id)) return; // Skip jika sudah ditemukan

      const charEl = document.createElement('div');
      charEl.className = `game-character game-character--${currentLevel.difficulty}`;
      charEl.setAttribute('data-char-id', char.id);
      charEl.style.left = `${char.x}%`;
      charEl.style.top = `${char.y}%`;
      charEl.style.transform = 'translate(-50%, -50%)';

      // Pilih tipe karakter (acak atau berdasarkan index)
      const charType = index % 2 === 0 ? 'meccha' : 'blocky';
      charEl.classList.add(`game-character--${charType}`);

      container.appendChild(charEl);
    });
  }

  /**
   * Sembunyikan karakter yang sudah ditemukan
   */
  function hideFoundCharacter(charId) {
    const charEl = document.querySelector(`[data-char-id="${charId}"]`);
    if (charEl) {
      charEl.classList.add('found');
      setTimeout(() => charEl.remove(), 500);
    }
  }

  /**
   * Start the countdown timer
   */
  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
      if (gameState !== 'playing') return;

      timeLeft--;
      updateTimerDisplay();

      if (timeLeft <= 0) {
        endGame(false); // Time's up - lose
      }
    }, 1000);
  }

  /**
   * Pause the game
   */
  function pauseGame() {
    if (gameState !== 'playing') return;
    gameState = 'paused';
    if (typeof AudioManager !== 'undefined') {
      AudioManager.pause();
    }
  }

  /**
   * Resume the game
   */
  function resumeGame() {
    if (gameState !== 'paused') return;
    gameState = 'playing';
    if (typeof AudioManager !== 'undefined') {
      AudioManager.resume();
    }
  }

  /**
   * Handle click on game image
   */
  function handleGameClick(e) {
    if (gameState !== 'playing') return;
    if (!currentLevel) return;

    // Gunakan container sebagai referensi agar koordinat sinkron dengan karakter
    const container = document.getElementById('gameImageContainer');
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Get current stage characters
    const stageData = currentLevel.stages[currentStage - 1];
    if (!stageData) return;

    // Check if click hit any hidden character
    let found = false;
    for (const char of stageData.characters) {
      if (foundCharacters.includes(char.id)) continue;

      const distance = Math.sqrt(Math.pow(x - char.x, 2) + Math.pow(y - char.y, 2));
      if (distance <= char.size + CLICK_TOLERANCE) {
        // Found a character!
        foundCharacters.push(char.id);
        found = true;

        // Calculate stage score for this character
        const charScore = 500;
        stageScore += charScore;
        totalStagesScore += charScore;
        score = totalStagesScore; // Update total score

        // Show found animation
        showFoundEffect(e.clientX - rect.left, e.clientY - rect.top, charScore);

        // Sembunyikan karakter yang ditemukan
        hideFoundCharacter(char.id);

        // Play sound
        if (typeof AudioManager !== 'undefined') {
          AudioManager.playSfx('click');
        }

        // Update UI
        updateUI();

        // Check if stage complete
        if (foundCharacters.length >= totalCharacters) {
          stageComplete();
        }

        break;
      }
    }

    // Show miss effect and lose life if nothing found
    if (!found) {
      showMissEffect(e.clientX - rect.left, e.clientY - rect.top);
      loseLife();
    }
  }

  /**
   * Lose a life
   */
  function loseLife() {
    lives--;
    updateLivesDisplay();

    // Play miss sound
    if (typeof AudioManager !== 'undefined') {
      AudioManager.playSfx('hover');
    }

    // Check if game over
    if (lives <= 0) {
      endGame(false);
    }
  }

  /**
   * Stage completed
   */
  function stageComplete() {
    stagesCompleted++;
    gameState = 'stageComplete';

    // Play success sound
    if (typeof AudioManager !== 'undefined') {
      AudioManager.playSfx('modalOpen');
    }

    console.log(`✅ Stage ${currentStage} complete! Score: ${stageScore}`);

    // Check if all stages complete
    if (currentStage >= TOTAL_STAGES) {
      // All stages done - player won!
      setTimeout(() => endGame(true), 1000);
    } else {
      // Show stage complete message, then start next stage
      showStageComplete();
    }
  }

  /**
   * Show stage complete animation
   */
  function showStageComplete() {
    const effect = document.createElement('div');
    effect.className = 'game-stage-complete';
    effect.innerHTML = `
      <div class="stage-complete-content">
        <h3>Stage ${currentStage} Complete!</h3>
        <p>Score: +${stageScore}</p>
      </div>
    `;

    const container = document.getElementById('gameImageContainer');
    if (container) {
      container.appendChild(effect);
      setTimeout(() => {
        effect.remove();
        // Start next stage
        currentStage++;
        startStage();
      }, 1500);
    } else {
      // Fallback if container not found
      currentStage++;
      startStage();
    }
  }

  /**
   * Show found character effect
   */
  function showFoundEffect(x, y, points) {
    const effect = document.createElement('div');
    effect.className = 'game-found-effect';
    effect.innerHTML = `+${points}`;
    effect.style.left = x + 'px';
    effect.style.top = y + 'px';

    const container = document.getElementById('gameImageContainer');
    if (container) {
      container.appendChild(effect);
      setTimeout(() => effect.remove(), 1000);
    }

    // Paint splash effect
    showPaintSplash(x, y);
  }

  /**
   * Show colorful paint splash effect (Meccha Chameleon style)
   */
  function showPaintSplash(x, y) {
    const container = document.getElementById('gameImageContainer');
    if (!container) return;

    const splash = document.createElement('div');
    splash.className = 'game-paint-splash';
    splash.style.left = x + 'px';
    splash.style.top = y + 'px';

    const colors = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#5856d6', '#af52de', '#ff2d55', '#00c7be', '#ff6482'];
    const blobCount = 10 + Math.floor(Math.random() * 5);

    for (let i = 0; i < blobCount; i++) {
      const blob = document.createElement('div');
      blob.className = 'splash-blob';

      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 15 + Math.random() * 30;
      const angle = (Math.PI * 2 * i) / blobCount + (Math.random() - 0.5) * 0.8;
      const distance = 20 + Math.random() * 50;
      const bx = Math.cos(angle) * distance;
      const by = Math.sin(angle) * distance;
      const delay = Math.random() * 0.15;

      blob.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        left: ${bx}px;
        top: ${by}px;
        animation-delay: ${delay}s;
        border-radius: ${40 + Math.random() * 20}%;
      `;

      splash.appendChild(blob);
    }

    container.appendChild(splash);
    setTimeout(() => splash.remove(), 1300);
  }

  /**
   * Show miss click effect
   */
  function showMissEffect(x, y) {
    const effect = document.createElement('div');
    effect.className = 'game-miss-effect';
    effect.style.left = x + 'px';
    effect.style.top = y + 'px';

    const container = document.getElementById('gameImageContainer');
    if (container) {
      container.appendChild(effect);
      setTimeout(() => effect.remove(), 500);
    }
  }

  /**
   * End the game
   */
  function endGame(won) {
    gameState = won ? 'won' : 'lost';

    // Stop timer
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    // Calculate final score
    const timeTaken = maxTime - timeLeft;
    totalTimeTaken = timeTaken;

    // Add bonuses for winning
    if (won) {
      // Remaining lives bonus: 1 life = 100 points
      const livesBonus = lives * 100;
      // Remaining time bonus: 1 second = 20 points
      const timeBonus = timeLeft * 20;
      score += livesBonus + timeBonus;
    }

    // Calculate star rating
    const stars = calculateStars(score);

    // Submit score to leaderboard (if logged in)
    if (typeof Leaderboard !== 'undefined') {
      Leaderboard.submitScore(currentLevel.levelId, score, stagesCompleted, totalTimeTaken);
    }

    // Show result
    showResult(won, stars);

    console.log(won ? `🎉 You won! Score: ${score}, Stars: ${stars}` : `😢 Game Over at Stage ${currentStage}`);
  }

  /**
   * Calculate star rating based on score
   */
  function calculateStars(score) {
    if (score >= 3000) return 3;
    if (score >= 2000) return 2;
    if (score >= 1000) return 1;
    return 0;
  }

  /**
   * Show game result
   */
  function showResult(won, stars) {
    const resultScreen = document.getElementById('gameResult');
    if (!resultScreen) return;

    const resultTitle = resultScreen.querySelector('.result-title');
    const resultScore = resultScreen.querySelector('.result-score');
    const resultTime = resultScreen.querySelector('.result-time');
    const resultStages = resultScreen.querySelector('.result-stages');
    const resultStars = resultScreen.querySelector('.result-stars');

    if (resultTitle) {
      if (won) {
        resultTitle.textContent = '🎉 Level Complete!';
        resultTitle.style.color = '#4cd964';
      } else {
        resultTitle.textContent = `💔 Game Over - Stage ${currentStage}`;
        resultTitle.style.color = '#ff3b30';
      }
    }

    if (resultScore) resultScore.textContent = `Total Score: ${score}`;
    if (resultTime) resultTime.textContent = `Time: ${formatTime(totalTimeTaken)}`;
    if (resultStages) resultStages.textContent = `Stages: ${stagesCompleted}/${TOTAL_STAGES}`;

    if (resultStars) {
      let starsHTML = '';
      for (let i = 0; i < 3; i++) {
        starsHTML += i < stars ? '⭐' : '☆';
      }
      resultStars.innerHTML = starsHTML;
    }

    resultScreen.classList.add('active');
  }

  /**
   * Format time in MM:SS
   */
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Update timer display
   */
  function updateTimerDisplay() {
    if (!timerDisplay) return;

    timerDisplay.textContent = formatTime(timeLeft);

    // Add warning class when time is low
    if (timeLeft <= 30) {
      timerDisplay.classList.add('warning');
    } else {
      timerDisplay.classList.remove('warning');
    }
  }

  /**
   * Update lives display
   */
  function updateLivesDisplay() {
    if (!livesDisplay) return;

    let heartsHTML = '';
    for (let i = 0; i < maxLives; i++) {
      heartsHTML += i < lives ? '❤️' : '🖤';
    }
    livesDisplay.innerHTML = heartsHTML;
  }

  /**
   * Update stage display
   */
  function updateStageDisplay() {
    if (!stageDisplay) return;
    stageDisplay.textContent = `Stage ${currentStage}/${TOTAL_STAGES}`;
  }

  /**
   * Update game UI
   */
  function updateUI() {
    if (scoreDisplay) scoreDisplay.textContent = score;
    if (foundDisplay) foundDisplay.textContent = `${foundCharacters.length}/${totalCharacters}`;
    updateLivesDisplay();
    updateStageDisplay();
    updateTimerDisplay();
  }

  /**
   * Reset game to idle state
   */
  function resetGame() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    gameState = 'idle';
    currentLevel = null;
    score = 0;
    totalStagesScore = 0;
    lives = 0;
    maxLives = 0;
    timeLeft = 0;
    maxTime = 0;
    currentStage = 1;
    stagesCompleted = 0;
    foundCharacters = [];
    totalCharacters = 0;
    stageScore = 0;
    totalTimeTaken = 0;

    // Hide screens
    if (gameScreen) gameScreen.classList.remove('active');
    const resultScreen = document.getElementById('gameResult');
    if (resultScreen) resultScreen.classList.remove('active');

    // Hapus semua karakter placeholder
    const container = document.getElementById('gameImageContainer');
    if (container) {
      container.querySelectorAll('.game-character').forEach(el => el.remove());
    }
  }

  /**
   * Go back to level select
   */
  function backToLevelSelect() {
    resetGame();
    if (typeof Modals !== 'undefined') {
      Modals.open('modalLevelSelect');
    }
  }

  /**
   * Get available levels
   */
  function getLevels() {
    return levels;
  }

  /**
   * Get current game state
   */
  function getState() {
    return {
      gameState,
      currentLevel,
      score,
      lives,
      maxLives,
      timeLeft,
      maxTime,
      currentStage,
      stagesCompleted,
      totalStages: TOTAL_STAGES,
      foundCharacters: [...foundCharacters],
      totalCharacters,
      stageScore,
      totalStagesScore
    };
  }

  // --- Public Methods ---

  /**
   * Initialize game engine
   */
  async function init() {
    initDOM();

    // Load levels from JSON
    await loadLevelsFromJSON();

    // Add click handler to game container (agar koordinat sinkron dengan karakter)
    const gameContainer = document.getElementById('gameImageContainer');
    if (gameContainer) {
      gameContainer.addEventListener('click', handleGameClick);
    }

    // Pause button
    if (pauseButton) {
      pauseButton.addEventListener('click', () => {
        if (gameState === 'playing') {
          pauseGame();
          pauseButton.textContent = '▶';
        } else if (gameState === 'paused') {
          resumeGame();
          pauseButton.textContent = '⏸';
        }
      });
    }

    // Hint button
    if (hintButton) {
      hintButton.addEventListener('click', useHint);
    }

    console.log('🎮 Game Engine initialized');
  }

  /**
   * Use a hint (optional feature)
   */
  function useHint() {
    if (gameState !== 'playing') return;
    if (!currentLevel) return;

    const stageData = currentLevel.stages[currentStage - 1];
    if (!stageData) return;

    // Find first unfound character
    const unfound = stageData.characters.find(c => !foundCharacters.includes(c.id));
    if (!unfound) return;

    // Deduct score for hint
    score = Math.max(0, score - 50);
    totalStagesScore = Math.max(0, totalStagesScore - 50);

    // Show hint
    const hints = [
      'Try looking near the center...',
      'Check the corners...',
      'Look for something unusual...',
      'Search the shadows...',
      'Focus on patterns...'
    ];
    const hint = hints[Math.floor(Math.random() * hints.length)];

    if (typeof Modals !== 'undefined') {
      Modals.showToast(`💡 ${hint}`);
    }

    updateUI();
  }

  return {
    init,
    loadLevel,
    startGame,
    pauseGame,
    resumeGame,
    resetGame,
    backToLevelSelect,
    getLevels,
    getState
  };
})();

// Auto init when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(GameEngine.init, 600);
});
