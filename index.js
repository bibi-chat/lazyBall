const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const PORT = process.env.PORT || 3000;

// Server setup
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Game constants
const GAME_CONFIG = {
  maxScore: 5,
  updateInterval: 16, // ~60fps
  paddleSpeed: 5,
  ballSpeed: 7
};

// Game state management
const matchmakingQueue = [];
const activeGames = new Map();

// Socket connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Matchmaking
  socket.on('findMatch', () => {
    matchmakingQueue.push(socket.id);
    if (matchmakingQueue.length >= 2) {
      const player1 = matchmakingQueue.shift();
      const player2 = matchmakingQueue.shift();
      startGame(player1, player2);
    }
  });

  // Game events
  socket.on('paddleMove', (position) => {
    updatePaddlePosition(socket.id, position);
  });

  // Cleanup
  socket.on('disconnect', () => {
    handleDisconnect(socket.id);
  });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});