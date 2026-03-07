import { getRoomsMap, removeRoom, getAllRooms, addMessageToRoom } from './roomManager.js';
import { handleAiAnalysisForRoom } from './aiConversationAnalyzer.js';

const INACTIVITY_LIMIT_MS = 5 * 60 * 1000; // 5 minutes

export const startTimerTicks = (io) => {
  // Run every 1 second
  setInterval(() => {
    const rooms = getRoomsMap();
    const roomsToDelete = [];
    const now = Date.now();

    let updatedRoomsList = false;

    for (const [roomId, room] of rooms.entries()) {
      // Check inactivity
      if (now - room.lastActiveTime > INACTIVITY_LIMIT_MS) {
        roomsToDelete.push(roomId);
        continue;
      }

      // Check timer
      room.remainingTime -= 1;

      // Determine if a vote should automatically trigger
      if (room.remainingTime <= 3 * 60 && !room.isVoteActive && room.userCount > 0) {
        room.isVoteActive = true;
        io.to(roomId).emit('vote_started', {
           message: "Less than 3 minutes remaining! A vote to extend time has begun."
        });
      }
      
      // Periodic AI Analysis Trigger (every 2 mins)
      if (now - room.lastAnalysisTime > 2 * 60 * 1000) {
        handleAiAnalysisForRoom(roomId, io);
      }

      // Idle Prompt Injection (no messages for 1 minute)
      if (now - room.lastActiveTime > 60 * 1000 && !room.hasInjectedPrompt && room.suggestedPrompt && room.userCount > 0) {
         room.hasInjectedPrompt = true;
         const promptMsg = {
            username: 'AI Guide',
            message: `Thought starter: "${room.suggestedPrompt}"`,
            timestamp: Date.now(),
            isSystem: true
         };
         // We push it but bypass normal routing since it's system. Actually we should use addMessageToRoom
         addMessageToRoom(roomId, promptMsg);
         io.to(roomId).emit('receive_message', promptMsg);
      }

      if (room.remainingTime <= 0) {
        roomsToDelete.push(roomId);
      } else {
        // Broadcast timer update to the room
        io.to(roomId).emit('timer_update', { remainingTime: room.remainingTime });
      }
    }

    // Clean up expired rooms
    if (roomsToDelete.length > 0) {
      roomsToDelete.forEach(async id => {
        await removeRoom(id);
        io.to(id).emit('room_closed', { reason: 'timer_expired_or_inactive' });
        // Disconnect sockets from room (handled automatically if they leave or we force them)
        io.socketsLeave(id);
      });
      updatedRoomsList = true;
    }

    // Every tick (or maybe less frequently), broadcast the updated list to the 'home' room
    // For now, doing it every second to keep the homepage timers ticking live too
    io.to('home').emit('rooms_list', getAllRooms());

  }, 1000);
};
