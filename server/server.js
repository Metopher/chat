import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { setupSockets } from './socket.js';
import { startAiCronJob } from './aiTopicGenerator.js';
import { startTimerTicks } from './timerManager.js';

dotenv.config();

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Setup sockets for incoming connections
setupSockets(io);

// Start the timer ticking engine
startTimerTicks(io);

// Start background job for generating new AI topics
startAiCronJob(io);

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve frontend build dynamically
app.use(express.static(path.join(__dirname, 'public')));

// Healthcheck / catch-all endpoint (Express 5 safe)
app.get(/^.*$/, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 4005;

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
