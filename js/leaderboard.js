/* =========================================
   CAMO HUNT! — Leaderboard System
   Handles player rankings and scores
   ========================================= */

const Leaderboard = (() => {
  // --- Config ---
  const LEADERBOARD_PAGE_SIZE = 10;
  const SCORE_COLLECTION = 'leaderboard';

  // --- State ---
  let currentLevelFilter = 'all';
  let currentCountryFilter = 'all';
  let currentPage = 1;
  let leaderboardData = [];
  let totalEntries = 0;

  // --- DOM Elements ---
  let leaderboardModal = null;
  let leaderboardList = null;
  let leaderboardTitle = null;
  let leaderboardPagination = null;
  let myRankDisplay = null;

  // --- Country Flags ---
  const countryFlags = {
    'Indonesia': '🇮🇩',
    'Malaysia': '🇲🇾',
    'Singapore': '🇸🇬',
    'Thailand': '🇹🇭',
    'Philippines': '🇵🇭',
    'Vietnam': '🇻🇳',
    'Japan': '🇯🇵',
    'South Korea': '🇰🇷',
    'China': '🇨🇳',
    'India': '🇮🇳',
    'United States': '🇺🇸',
    'United Kingdom': '🇬🇧',
    'Other': '🌍'
  };

  // --- Private Methods ---

  /**
   * Initialize DOM elements
   */
  function initDOM() {
    leaderboardModal = document.getElementById('modalLeaderboard');
    leaderboardList = document.getElementById('leaderboardList');
    leaderboardTitle = document.getElementById('leaderboardTitle');
    leaderboardPagination = document.getElementById('leaderboardPagination');
    myRankDisplay = document.getElementById('myRankDisplay');
  }

  /**
   * Fetch leaderboard data from Firestore
   */
  async function fetchLeaderboard() {
    if (!window.fbDb) {
      console.warn('Firebase not configured');
      return [];
    }

    try {
      let query = window.fbDb.collection(SCORE_COLLECTION);

      // Apply filters
      if (currentLevelFilter !== 'all') {
        query = query.where('levelId', '==', parseInt(currentLevelFilter));
      }
      if (currentCountryFilter !== 'all') {
        query = query.where('country', '==', currentCountryFilter);
      }

      // Order by score descending
      query = query.orderBy('score', 'desc');

      // Load all matching docs (Firestore v8 has no .offset())
      const snapshot = await query.get();
      totalEntries = snapshot.size;

      const allEntries = [];
      snapshot.forEach(doc => {
        allEntries.push({ id: doc.id, ...doc.data() });
      });

      // Manual pagination in JS
      const offset = (currentPage - 1) * LEADERBOARD_PAGE_SIZE;
      return allEntries.slice(offset, offset + LEADERBOARD_PAGE_SIZE);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      return [];
    }
  }

  /**
   * Submit a score to the leaderboard
   */
  async function submitScore(levelId, score, stagesCompleted, timeTaken) {
    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user) {
      console.log('⚠️ Leaderboard: User not logged in, skipping submit');
      return false;
    }

    if (!window.fbDb) {
      console.log('⚠️ Leaderboard: Firebase not initialized');
      return false;
    }

    // Skip jika score 0 dan tidak ada stage selesai
    if (score <= 0 && stagesCompleted <= 0) {
      console.log('⚠️ Leaderboard: No meaningful score to submit');
      return false;
    }

    try {
      // Get user data for display
      const userDoc = await window.fbDb.collection('users').doc(user.uid).get();
      const userData = userDoc.exists ? userDoc.data() : {};

      const scoreData = {
        uid: user.uid,
        username: userData.username || user.displayName || 'Player',
        country: userData.country || 'Other',
        levelId: levelId,
        score: score,
        stagesCompleted: stagesCompleted,
        totalTimeTaken: timeTaken,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
      };

      // Check if user already has a score for this level
      const existingScore = await window.fbDb.collection(SCORE_COLLECTION)
        .where('uid', '==', user.uid)
        .where('levelId', '==', levelId)
        .get();

      if (existingScore.empty) {
        // New score entry
        await window.fbDb.collection(SCORE_COLLECTION).add(scoreData);
      } else {
        // Update if new score is higher OR more stages completed
        const existingDoc = existingScore.docs[0];
        const existingData = existingDoc.data();
        const shouldUpdate = score > existingData.score || 
                            (stagesCompleted > existingData.stagesCompleted) ||
                            (stagesCompleted === existingData.stagesCompleted && score > existingData.score);
        
        if (shouldUpdate) {
          await existingDoc.ref.update({
            score: score,
            stagesCompleted: stagesCompleted,
            totalTimeTaken: timeTaken,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
          });
        }
      }

      console.log('🏆 Score submitted:', score);
      return true;
    } catch (error) {
      console.error('Error submitting score:', error);
      return false;
    }
  }

  /**
   * Get user's rank for a level
   */
  async function getUserRank(levelId) {
    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user || !window.fbDb) return null;

    try {
      let query = window.fbDb.collection(SCORE_COLLECTION)
        .where('levelId', '==', levelId)
        .orderBy('score', 'desc');

      const snapshot = await query.get();
      let rank = 1;

      for (const doc of snapshot.docs) {
        if (doc.data().uid === user.uid) {
          return {
            rank: rank,
            score: doc.data().score,
            totalPlayers: snapshot.size
          };
        }
        rank++;
      }

      return null;
    } catch (error) {
      console.error('Error getting user rank:', error);
      return null;
    }
  }

  /**
   * Render leaderboard entries
   */
  function renderLeaderboard(entries) {
    if (!leaderboardList) return;

    leaderboardList.innerHTML = '';

    if (entries.length === 0) {
      leaderboardList.innerHTML = '<div class="leaderboard-empty">No scores yet. Be the first!</div>';
      return;
    }

    entries.forEach((entry, index) => {
      const rank = (currentPage - 1) * LEADERBOARD_PAGE_SIZE + index + 1;
      const flag = countryFlags[entry.country] || '🌍';

      const item = document.createElement('div');
      item.className = 'leaderboard-item';

      // Highlight top 3
      if (rank <= 3) {
        item.classList.add(`leaderboard-item--rank-${rank}`);
      }

      // Highlight current user
      const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
      if (user && entry.uid === user.uid) {
        item.classList.add('leaderboard-item--me');
      }

      item.innerHTML = `
        <div class="leaderboard-rank">
          ${rank <= 3 ? getRankIcon(rank) : `<span class="rank-number">${rank}</span>`}
        </div>
        <div class="leaderboard-info">
          <span class="leaderboard-flag">${flag}</span>
          <span class="leaderboard-username">${entry.username}</span>
          <span class="leaderboard-stages">${entry.stagesCompleted || 0}/5</span>
        </div>
        <div class="leaderboard-score">${entry.score.toLocaleString()}</div>
      `;

      leaderboardList.appendChild(item);
    });
  }

  /**
   * Get rank icon for top 3
   */
  function getRankIcon(rank) {
    switch (rank) {
      case 1: return '<span class="rank-icon rank-1">🥇</span>';
      case 2: return '<span class="rank-icon rank-2">🥈</span>';
      case 3: return '<span class="rank-icon rank-3">🥉</span>';
      default: return `<span class="rank-number">${rank}</span>`;
    }
  }

  /**
   * Render pagination
   */
  function renderPagination() {
    if (!leaderboardPagination) return;

    const totalPages = Math.ceil(totalEntries / LEADERBOARD_PAGE_SIZE);
    if (totalPages <= 1) {
      leaderboardPagination.innerHTML = '';
      return;
    }

    let html = '';

    // Previous button
    if (currentPage > 1) {
      html += `<button class="pagination-btn" data-page="${currentPage - 1}">←</button>`;
    }

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
      if (i === currentPage) {
        html += `<button class="pagination-btn active">${i}</button>`;
      } else if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
        html += `<button class="pagination-btn" data-page="${i}">${i}</button>`;
      } else if (i === currentPage - 3 || i === currentPage + 3) {
        html += `<span class="pagination-dots">...</span>`;
      }
    }

    // Next button
    if (currentPage < totalPages) {
      html += `<button class="pagination-btn" data-page="${currentPage + 1}">→</button>`;
    }

    leaderboardPagination.innerHTML = html;

    // Add click handlers
    leaderboardPagination.querySelectorAll('.pagination-btn[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPage = parseInt(btn.dataset.page);
        refreshLeaderboard();
      });
    });
  }

  /**
   * Update my rank display
   */
  async function updateMyRank() {
    if (!myRankDisplay) return;

    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user) {
      myRankDisplay.innerHTML = '<div class="my-rank-empty">Sign in to see your rank</div>';
      return;
    }

    // Get rank for current level filter
    const levelId = currentLevelFilter === 'all' ? 1 : parseInt(currentLevelFilter);
    const rankData = await getUserRank(levelId);

    if (rankData) {
      myRankDisplay.innerHTML = `
        <div class="my-rank-info">
          <span class="my-rank-label">Your Rank:</span>
          <span class="my-rank-value">#${rankData.rank}</span>
          <span class="my-rank-score">${rankData.score.toLocaleString()} pts</span>
          <span class="my-rank-total">/ ${rankData.totalPlayers} players</span>
        </div>
      `;
    } else {
      myRankDisplay.innerHTML = '<div class="my-rank-empty">No scores yet. Play to get ranked!</div>';
    }
  }

  /**
   * Refresh leaderboard data
   */
  async function refreshLeaderboard() {
    leaderboardData = await fetchLeaderboard();
    renderLeaderboard(leaderboardData);
    renderPagination();
    updateMyRank();
  }

  /**
   * Show leaderboard modal
   */
  async function showLeaderboard() {
    currentPage = 1;
    await refreshLeaderboard();

    if (typeof Modals !== 'undefined') {
      Modals.open('modalLeaderboard');
    }
  }

  // --- Public Methods ---

  /**
   * Initialize leaderboard system
   */
  function init() {
    initDOM();

    // Leaderboard button
    const btnLeaderboard = document.getElementById('btnLeaderboard');
    if (btnLeaderboard) {
      btnLeaderboard.addEventListener('click', showLeaderboard);
    }

    // Level filter
    const levelFilter = document.getElementById('leaderboardLevelFilter');
    if (levelFilter) {
      levelFilter.addEventListener('change', (e) => {
        currentLevelFilter = e.target.value;
        currentPage = 1;
        refreshLeaderboard();
      });
    }

    // Country filter
    const countryFilter = document.getElementById('leaderboardCountryFilter');
    if (countryFilter) {
      countryFilter.addEventListener('change', (e) => {
        currentCountryFilter = e.target.value;
        currentPage = 1;
        refreshLeaderboard();
      });
    }

    // Close button
    const closeLeaderboard = document.getElementById('closeLeaderboard');
    if (closeLeaderboard) {
      closeLeaderboard.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') {
          Modals.close('modalLeaderboard');
        }
      });
    }

    console.log('🏆 Leaderboard system initialized');
  }

  return {
    init,
    submitScore,
    getUserRank,
    showLeaderboard,
    refreshLeaderboard
  };
})();

// Auto init when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(Leaderboard.init, 800);
});
