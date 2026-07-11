/* =========================================
   CAMO HUNT! — Room System
   Handles Create/Join room for multiplayer
   ========================================= */

const RoomSystem = (() => {
  // --- Config ---
  const ROOM_CODE_LENGTH = 6;
  const ROOM_EXPIRY_HOURS = 24;

  // --- State ---
  let currentRoom = null;
  let isHost = false;
  let roomListener = null;

  // --- DOM Elements ---
  let createRoomModal = null;
  let joinRoomModal = null;
  let waitingRoomModal = null;
  let roomCodeDisplay = null;
  let playerList = null;

  // --- Room Code Generator ---
  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars (I, O, 0, 1)
    let code = '';
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // --- Private Methods ---

  /**
   * Initialize DOM elements
   */
  function initDOM() {
    createRoomModal = document.getElementById('modalCreateRoom');
    joinRoomModal = document.getElementById('modalJoinRoom');
    waitingRoomModal = document.getElementById('modalWaitingRoom');
    roomCodeDisplay = document.getElementById('roomCodeDisplay');
    playerList = document.getElementById('playerList');
  }

  /**
   * Create a new room
   */
  async function createRoom(levelId) {
    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user) {
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Please sign in to create a room!');
      }
      return null;
    }

    if (!window.fbDb) {
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Firebase is not configured!');
      }
      return null;
    }

    const roomCode = generateRoomCode();
    const roomData = {
      roomCode: roomCode,
      host: user.uid,
      hostName: user.displayName || 'Player',
      players: [{
        uid: user.uid,
        username: user.displayName || 'Player',
        country: 'Other',
        ready: false
      }],
      status: 'waiting',
      config: {
        levelId: levelId || 1,
        timeLimit: 90,
        maxPlayers: 4
      },
      scores: {},
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    try {
      await window.fbDb.collection('rooms').doc(roomCode).set(roomData);
      currentRoom = roomData;
      isHost = true;

      console.log('🏠 Room created:', roomCode);

      // Show waiting room
      showWaitingRoom(roomCode);

      // Start listening for room updates
      startRoomListener(roomCode);

      return roomCode;
    } catch (error) {
      console.error('Error creating room:', error);
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Failed to create room!');
      }
      return null;
    }
  }

  /**
   * Join an existing room
   */
  async function joinRoom(roomCode) {
    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user) {
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Please sign in to join a room!');
      }
      return false;
    }

    if (!window.fbDb) {
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Firebase is not configured!');
      }
      return false;
    }

    try {
      const roomRef = window.fbDb.collection('rooms').doc(roomCode);
      const roomDoc = await roomRef.get();

      if (!roomDoc.exists) {
        if (typeof Modals !== 'undefined') {
          Modals.showToast('Room not found!');
        }
        return false;
      }

      const roomData = roomDoc.data();

      // Check room status
      if (roomData.status !== 'waiting') {
        if (typeof Modals !== 'undefined') {
          Modals.showToast('Room is already in game!');
        }
        return false;
      }

      // Check player limit
      if (roomData.players.length >= roomData.config.maxPlayers) {
        if (typeof Modals !== 'undefined') {
          Modals.showToast('Room is full!');
        }
        return false;
      }

      // Check if already in room
      const alreadyInRoom = roomData.players.some(p => p.uid === user.uid);
      if (alreadyInRoom) {
        currentRoom = roomData;
        isHost = roomData.host === user.uid;
        showWaitingRoom(roomCode);
        startRoomListener(roomCode);
        return true;
      }

      // Add player to room
      const newPlayer = {
        uid: user.uid,
        username: user.displayName || 'Player',
        country: 'Other',
        ready: false
      };

      await roomRef.update({
        players: firebase.firestore.FieldValue.arrayUnion(newPlayer)
      });

      currentRoom = { ...roomData, players: [...roomData.players, newPlayer] };
      isHost = false;

      console.log('🏠 Joined room:', roomCode);

      // Show waiting room
      showWaitingRoom(roomCode);

      // Start listening for room updates
      startRoomListener(roomCode);

      return true;
    } catch (error) {
      console.error('Error joining room:', error);
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Failed to join room!');
      }
      return false;
    }
  }

  /**
   * Leave the current room
   */
  async function leaveRoom() {
    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user || !currentRoom) return;

    if (!window.fbDb) return;

    try {
      const roomCode = currentRoom.roomCode;
      const roomRef = window.fbDb.collection('rooms').doc(roomCode);
      const roomDoc = await roomRef.get();

      if (roomDoc.exists) {
        const roomData = roomDoc.data();

        // Remove player from room
        const updatedPlayers = roomData.players.filter(p => p.uid !== user.uid);

        if (updatedPlayers.length === 0) {
          // No players left, delete room
          await roomRef.delete();
        } else {
          // If host left, transfer host to first player
          let newHost = roomData.host;
          if (roomData.host === user.uid && updatedPlayers.length > 0) {
            newHost = updatedPlayers[0].uid;
          }

          await roomRef.update({
            players: updatedPlayers,
            host: newHost
          });
        }
      }

      // Stop listening
      stopRoomListener();

      currentRoom = null;
      isHost = false;

      console.log('🏠 Left room');

      // Close modals
      if (typeof Modals !== 'undefined') {
        Modals.closeAll();
        Modals.showToast('Left the room');
      }
    } catch (error) {
      console.error('Error leaving room:', error);
    }
  }

  /**
   * Toggle player ready status
   */
  async function toggleReady() {
    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user || !currentRoom) return;

    if (!window.fbDb) return;

    try {
      const roomCode = currentRoom.roomCode;
      const roomRef = window.fbDb.collection('rooms').doc(roomCode);
      const roomDoc = await roomRef.get();

      if (!roomDoc.exists) return;

      const roomData = roomDoc.data();
      const playerIndex = roomData.players.findIndex(p => p.uid === user.uid);

      if (playerIndex === -1) return;

      // Toggle ready status
      const updatedPlayers = [...roomData.players];
      updatedPlayers[playerIndex].ready = !updatedPlayers[playerIndex].ready;

      await roomRef.update({ players: updatedPlayers });

      console.log('🎮 Ready status toggled:', updatedPlayers[playerIndex].ready);
    } catch (error) {
      console.error('Error toggling ready:', error);
    }
  }

  /**
   * Start the game (host only)
   */
  async function startGame() {
    if (!isHost || !currentRoom) return;

    const user = typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
    if (!user) return;

    if (!window.fbDb) return;

    try {
      const roomCode = currentRoom.roomCode;
      const roomRef = window.fbDb.collection('rooms').doc(roomCode);
      const roomDoc = await roomRef.get();

      if (!roomDoc.exists) return;

      const roomData = roomDoc.data();

      // Check if all players are ready
      const allReady = roomData.players.every(p => p.ready || p.uid === user.uid);
      if (!allReady) {
        if (typeof Modals !== 'undefined') {
          Modals.showToast('Not all players are ready!');
        }
        return;
      }

      // Update room status
      await roomRef.update({ status: 'playing' });

      // Start the game with room config
      if (typeof GameEngine !== 'undefined') {
        const levelId = roomData.config.levelId;
        if (GameEngine.loadLevel(levelId)) {
          Modals.closeAll();
          GameEngine.startGame();
        }
      }

      console.log('🎮 Game started in room:', roomCode);
    } catch (error) {
      console.error('Error starting game:', error);
    }
  }

  /**
   * Show waiting room modal
   */
  function showWaitingRoom(roomCode) {
    if (roomCodeDisplay) {
      roomCodeDisplay.textContent = roomCode;
    }

    updatePlayerList();

    if (typeof Modals !== 'undefined') {
      Modals.closeAll();
      Modals.open('modalWaitingRoom');
    }
  }

  /**
   * Update player list display
   */
  function updatePlayerList() {
    if (!playerList || !currentRoom) return;

    playerList.innerHTML = '';

    currentRoom.players.forEach((player, index) => {
      const playerEl = document.createElement('div');
      playerEl.className = 'player-item';
      playerEl.innerHTML = `
        <div class="player-info">
          <span class="player-number">#${index + 1}</span>
          <span class="player-name">${player.username}</span>
          ${player.uid === currentRoom.host ? '<span class="player-host">HOST</span>' : ''}
        </div>
        <div class="player-status ${player.ready ? 'ready' : 'not-ready'}">
          ${player.ready ? '✓ Ready' : '... Waiting'}
        </div>
      `;
      playerList.appendChild(playerEl);
    });
  }

  /**
   * Start listening for room updates
   */
  function startRoomListener(roomCode) {
    if (!window.fbDb) return;

    // Stop existing listener
    stopRoomListener();

    roomListener = window.fbDb.collection('rooms').doc(roomCode)
      .onSnapshot((doc) => {
        if (doc.exists) {
          const roomData = doc.data();
          currentRoom = roomData;
          isHost = roomData.host === (typeof Auth !== 'undefined' && Auth.getCurrentUser() ? Auth.getCurrentUser().uid : null);

          updatePlayerList();

          // Check if game started
          if (roomData.status === 'playing') {
            stopRoomListener();
            if (typeof Modals !== 'undefined') {
              Modals.closeAll();
            }
          }
        } else {
          // Room was deleted
          stopRoomListener();
          currentRoom = null;
          if (typeof Modals !== 'undefined') {
            Modals.closeAll();
            Modals.showToast('Room was closed');
          }
        }
      });
  }

  /**
   * Stop listening for room updates
   */
  function stopRoomListener() {
    if (roomListener) {
      roomListener();
      roomListener = null;
    }
  }

  /**
   * Copy room code to clipboard
   */
  function copyRoomCode() {
    if (!currentRoom) return;

    const roomCode = currentRoom.roomCode;
    navigator.clipboard.writeText(roomCode).then(() => {
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Room code copied!');
      }
    }).catch(() => {
      if (typeof Modals !== 'undefined') {
        Modals.showToast('Failed to copy room code');
      }
    });
  }

  /**
   * Get current room
   */
  function getCurrentRoom() {
    return currentRoom;
  }

  /**
   * Check if user is host
   */
  function isHostUser() {
    return isHost;
  }

  // --- Public Methods ---

  /**
   * Initialize room system
   */
  function init() {
    initDOM();

    // Create Room button
    const btnCreate = document.getElementById('btnCreate');
    if (btnCreate) {
      btnCreate.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') {
          Modals.open('modalCreateRoom');
        }
      });
    }

    // Join Room button
    const btnJoin = document.getElementById('btnJoin');
    if (btnJoin) {
      btnJoin.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') {
          Modals.open('modalJoinRoom');
        }
      });
    }

    // Create Room Form
    const formCreateRoom = document.getElementById('formCreateRoom');
    if (formCreateRoom) {
      formCreateRoom.addEventListener('submit', async (e) => {
        e.preventDefault();
        const levelSelect = document.getElementById('createRoomLevel');
        const levelId = levelSelect ? parseInt(levelSelect.value) : 1;
        await createRoom(levelId);
      });
    }

    // Join Room Form
    const formJoinRoom = document.getElementById('formJoinRoom');
    if (formJoinRoom) {
      formJoinRoom.addEventListener('submit', async (e) => {
        e.preventDefault();
        const codeInput = document.getElementById('joinRoomCode');
        const roomCode = codeInput ? codeInput.value.toUpperCase().trim() : '';
        if (roomCode.length !== ROOM_CODE_LENGTH) {
          if (typeof Modals !== 'undefined') {
            Modals.showToast('Invalid room code!');
          }
          return;
        }
        await joinRoom(roomCode);
      });
    }

    // Ready Button
    const btnReady = document.getElementById('btnReady');
    if (btnReady) {
      btnReady.addEventListener('click', toggleReady);
    }

    // Start Game Button (host only)
    const btnStartGame = document.getElementById('btnStartGame');
    if (btnStartGame) {
      btnStartGame.addEventListener('click', startGame);
    }

    // Leave Room Button
    const btnLeaveRoom = document.getElementById('btnLeaveRoom');
    if (btnLeaveRoom) {
      btnLeaveRoom.addEventListener('click', leaveRoom);
    }

    // Copy Room Code Button
    const btnCopyCode = document.getElementById('btnCopyCode');
    if (btnCopyCode) {
      btnCopyCode.addEventListener('click', copyRoomCode);
    }

    // Close buttons
    const closeCreateRoom = document.getElementById('closeCreateRoom');
    const closeJoinRoom = document.getElementById('closeJoinRoom');
    const closeWaitingRoom = document.getElementById('closeWaitingRoom');

    if (closeCreateRoom) {
      closeCreateRoom.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') Modals.close('modalCreateRoom');
      });
    }
    if (closeJoinRoom) {
      closeJoinRoom.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') Modals.close('modalJoinRoom');
      });
    }
    if (closeWaitingRoom) {
      closeWaitingRoom.addEventListener('click', () => {
        if (typeof Modals !== 'undefined') Modals.close('modalWaitingRoom');
      });
    }

    console.log('🏠 Room System initialized');
  }

  return {
    init,
    createRoom,
    joinRoom,
    leaveRoom,
    toggleReady,
    startGame,
    getCurrentRoom,
    isHostUser
  };
})();

// Auto init when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(RoomSystem.init, 700);
});
