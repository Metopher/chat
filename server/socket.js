import { uniqueNamesGenerator, adjectives, colors, animals } from 'unique-names-generator';
import { 
  getAllRooms, 
  getRoom, 
  updateUserCount, 
  addMessageToRoom, 
  getMessagesForRoom, 
  toggleVote, 
  getVoteCount, 
  extendTimer
} from './roomManager.js';
import { handleAiAnalysisForRoom } from './aiConversationAnalyzer.js';

export const setupSockets = (io) => {
  io.on('connection', (socket) => {
    // In this upgraded system with Supabase auth, the client should send their JWT token or user profile info.
    // For now we will accept a 'profile' object upon connection to bind user data directly.
    socket.on('set_user_identity', (profile) => {
      // profile = { id, username, email }
      socket.data.userId = profile.id;
      socket.data.username = profile.username;
      socket.emit('session_created', { username: profile.username });
    });

    // Fallback if no identity set (legacy flow)
    const randomName = uniqueNamesGenerator({
      dictionaries: [adjectives, colors, animals],
      separator: '',
      style: 'capital'
    });
    
    if (!socket.data.username) {
        // Store user name on socket
        socket.data.username = randomName;
        // Wait for set_user_identity to emit session_created for real accounts, but emit fallback for now
        socket.emit('session_created', { username: randomName });
    }

    // Join homepage to listen for room list updates
    socket.on('join_home', () => {
      socket.join('home');
      socket.emit('rooms_list', getAllRooms());
    });

    socket.on('leave_home', () => {
      socket.leave('home');
    });

    // Join a specific chat room
    socket.on('join_room', (roomId) => {
      const room = getRoom(roomId);
      if (!room) {
        socket.emit('error', 'Room not found');
        return;
      }
      
      if (room.userCount >= 10) {
        socket.emit('error', 'This room is full (Max 10 users).');
        return;
      }

      socket.join(roomId);
      socket.data.currentRoom = roomId;

      updateUserCount(roomId, 1);
      io.to(roomId).emit('user_count_update', { count: room.userCount });
      io.to('home').emit('rooms_list', getAllRooms()); // Update home list

      // Send existing messages to the joined user
      socket.emit('room_history', { 
        topic: room.topic,
        description: room.description,
        currentMood: room.currentMood,
        topicCategory: room.topicCategory,
        suggestedPrompt: room.suggestedPrompt,
        emotionScore: room.emotionScore,
        messages: getMessagesForRoom(roomId),
        remainingTime: room.remainingTime,
        userCount: room.userCount,
        isVoteActive: room.isVoteActive
      });

      // Announce join
      io.to(roomId).emit('receive_message', {
        username: 'System',
        message: `${socket.data.username} joined the room.`,
        timestamp: Date.now(),
        isSystem: true
      });
    });

    // Send a message
    socket.on('send_message', async ({ roomId, message }) => {
      const room = getRoom(roomId);
      if (room) {
        const msgObj = {
          username: socket.data.username,
          userId: socket.data.userId, // Include the real DB ID
          message,
          timestamp: Date.now(),
          isSystem: false
        };
        await addMessageToRoom(roomId, msgObj); // Await because added Supabase logic
        io.to(roomId).emit('receive_message', msgObj);
        
        // Trigger AI analysis if message count threshold is met (20)
        if (room.messageCountSinceAnalysis >= 20) {
           handleAiAnalysisForRoom(roomId, io);
        }
      }
    });

    // Vote to extend
    socket.on('vote_extend', (roomId) => {
      const room = getRoom(roomId);
      if (room) {
        toggleVote(roomId, socket.id);
        const votes = getVoteCount(roomId);
        const requiredVotes = Math.ceil(room.userCount / 2); // Majority

        io.to(roomId).emit('vote_update', { votes, requiredVotes });

        if (votes >= requiredVotes && room.userCount > 0) {
          extendTimer(roomId, 10);
          io.to(roomId).emit('receive_message', {
            username: 'System',
            message: 'Timer extended by 10 minutes!',
            timestamp: Date.now(),
            isSystem: true
          });
          io.to(roomId).emit('vote_update', { votes: 0, requiredVotes: Math.ceil(room.userCount / 2) });
          io.to(roomId).emit('timer_update', { remainingTime: room.remainingTime });
        }
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.data.currentRoom) {
        const roomId = socket.data.currentRoom;
        updateUserCount(roomId, -1);
        const room = getRoom(roomId);
        if (room) {
          io.to(roomId).emit('user_count_update', { count: room.userCount });
          io.to('home').emit('rooms_list', getAllRooms());

          io.to(roomId).emit('receive_message', {
            username: 'System',
            message: `${socket.data.username} left the room.`,
            timestamp: Date.now(),
            isSystem: true
          });
        }
      }
    });
  });
};
