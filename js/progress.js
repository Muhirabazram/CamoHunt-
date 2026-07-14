/* =========================================
   CAMO HUNT! — Progress Manager
   Handles level progress (localStorage + Firestore)
   ========================================= */

const Progress = (() => {
  const STORAGE_KEY = 'camoHunt_progress';

  /**
   * Load progress from localStorage
   */
  function loadLocal() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  }

  /**
   * Save progress to localStorage
   */
  function saveLocal(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  /**
   * Get progress for a specific level from localStorage
   * Returns: { stars: 0-3, bestScore: number }
   */
  function getLevelProgress(levelId) {
    const local = loadLocal();
    return local[levelId] || { stars: 0, bestScore: 0 };
  }

  /**
   * Save level progress after game ends
   * Only updates if new performance is better
   */
  function saveLevelProgress(levelId, stars, score) {
    const local = loadLocal();
    const existing = local[levelId] || { stars: 0, bestScore: 0 };

    // Only update if new stars > old stars, or same stars but better score
    if (stars > existing.stars || (stars === existing.stars && score > existing.bestScore)) {
      local[levelId] = { stars, bestScore: score };
      saveLocal(local);
    }
  }

  /**
   * Sync localStorage progress to Firestore
   */
  async function syncToFirestore(uid) {
    if (!window.fbDb || !uid) return;
    const local = loadLocal();
    if (Object.keys(local).length === 0) return;

    try {
      const docRef = window.fbDb.collection('users').doc(uid);
      const doc = await docRef.get();

      if (doc.exists) {
        const existing = doc.data().progress || {};
        // Merge: keep higher stars/scores
        const merged = { ...existing };
        for (const [levelId, data] of Object.entries(local)) {
          if (!merged[levelId] || data.stars > merged[levelId].stars ||
              (data.stars === merged[levelId].stars && data.bestScore > merged[levelId].bestScore)) {
            merged[levelId] = data;
          }
        }
        await docRef.update({ progress: merged });
      } else {
        await docRef.set({ progress: local }, { merge: true });
      }

      // Clear localStorage after successful sync
      localStorage.removeItem(STORAGE_KEY);
      console.log('☁️ Progress synced to Firestore');
    } catch (error) {
      console.error('Failed to sync progress:', error);
    }
  }

  /**
   * Load progress from Firestore
   */
  async function loadFromFirestore(uid) {
    if (!window.fbDb || !uid) return null;
    try {
      const doc = await window.fbDb.collection('users').doc(uid).get();
      if (doc.exists && doc.data().progress) {
        return doc.data().progress;
      }
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
    return null;
  }

  /**
   * Get all progress (Firestore if logged in, else localStorage)
   */
  async function getAllProgress(uid) {
    if (uid) {
      const remote = await loadFromFirestore(uid);
      if (remote) return remote;
    }
    return loadLocal();
  }

  return {
    getLevelProgress,
    saveLevelProgress,
    syncToFirestore,
    loadFromFirestore,
    getAllProgress
  };
})();
