import { supabase } from './supabaseClient.js';

// In-memory storage for prototype
// Maps roomId -> { id, topic, userCount, remainingTime, messages: [], lastActiveTime, votes: Set }
const rooms = new Map();

// Helper to generate a short random ID
export const generateRoomId = () => Math.random().toString(36).substring(2, 8);

export const createRoom = async (topic, description, durationMinutes = 10) => {
  const roomId = generateRoomId();
  const newRoom = {
    id: roomId,
    topic,
    description,
    userCount: 0,
    remainingTime: durationMinutes * 60, // in seconds
    messages: [], // full history for new joiners
    lastActiveTime: Date.now(),
    votes: new Set(), // stores socketIds of users who voted YES
    isVoteActive: false,
    
    // AI Engine State
    currentMood: 'Neutral',
    topicCategory: 'General',
    suggestedPrompt: null,
    emotionScore: 50,
    messageBuffer: [], // recent messages for AI analysis (max 20)
    messageCountSinceAnalysis: 0,
    lastAnalysisTime: Date.now(),
    hasInjectedPrompt: false, // Tracks if idle prompt was sent
    isAnalyzing: false // Prevents overlapping AI parallel requests
  };
  rooms.set(roomId, newRoom);
  
  // Sync to Supabase
  const expiresAt = new Date(Date.now() + durationMinutes * 60000).toISOString();
  const { error } = await supabase.from('rooms').insert([{
    id: roomId,
    topic: topic,
    description: description,
    expires_at: expiresAt
  }]);

  if (error) {
    console.error("Supabase createRoom sync error:", error);
  }

  return newRoom;
};

export const getRoom = (roomId) => {
  return rooms.get(roomId);
};

export const getAllRooms = () => {
  return Array.from(rooms.values()).map(r => ({
    id: r.id,
    topic: r.topic,
    description: r.description,
    userCount: r.userCount,
    remainingTime: r.remainingTime
  }));
};

export const removeRoom = async (roomId) => {
  rooms.delete(roomId);
  
  // Delete from Supabase (will cascade delete all messages)
  const { error } = await supabase.from('rooms').delete().eq('id', roomId);
  if (error) console.error("Supabase removeRoom sync error:", error);
};

export const addMessageToRoom = async (roomId, messageObj) => {
  const room = rooms.get(roomId);
  if (room) {
    room.messages.push(messageObj);
    room.lastActiveTime = Date.now(); // Update activity
    room.hasInjectedPrompt = false; // Reset on new activity
    
    // Add to buffer for AI analysis
    room.messageBuffer.push(messageObj);
    if (room.messageBuffer.length > 20) {
      room.messageBuffer.shift(); // Keep max 20 messages
    }
    room.messageCountSinceAnalysis += 1;

    // Save to Supabase DB if not a system message
    if (!messageObj.isSystem && messageObj.userId) {
       const { error } = await supabase.from('messages').insert([{
         room_id: roomId,
         user_id: messageObj.userId,
         content: messageObj.message
       }]);
       
       if (error) {
         console.error("Supabase insert message error:", error);
       }
    }
  }
};

export const getMessagesForRoom = (roomId) => {
  const room = rooms.get(roomId);
  return room ? room.messages : [];
};

export const updateUserCount = (roomId, increment) => {
  const room = rooms.get(roomId);
  if (room) {
    room.userCount += increment;
    if (room.userCount < 0) room.userCount = 0;
  }
};

// Vote logic
export const toggleVote = (roomId, socketId) => {
  const room = rooms.get(roomId);
  if (room) {
    if (room.votes.has(socketId)) {
      room.votes.delete(socketId);
    } else {
      room.votes.add(socketId);
    }
  }
};

export const getVoteCount = (roomId) => {
  const room = rooms.get(roomId);
  return room ? room.votes.size : 0;
};

export const extendTimer = async (roomId, extraMinutes = 10) => {
  const room = rooms.get(roomId);
  if (room) {
    room.remainingTime += extraMinutes * 60;
    room.votes.clear(); // reset votes after extension
    room.isVoteActive = false; // Reset vote state so it can happen again next time it hits 3m
    
    // Update Supabase Expiry
    const newExpiresAt = new Date(Date.now() + room.remainingTime * 1000).toISOString();
    await supabase.from('rooms').update({ expires_at: newExpiresAt }).eq('id', roomId);
  }
};

// Export raw map for advanced iteration if needed
export const getRoomsMap = () => rooms;

export const setVoteActive = (roomId, isActive) => {
  const room = rooms.get(roomId);
  if (room) {
    room.isVoteActive = isActive;
  }
};

export const updateRoomAiState = (roomId, { topic, mood, category, suggestedPrompt, emotionScore }) => {
  const room = rooms.get(roomId);
  if (room) {
    if (topic) room.topic = topic;
    if (mood) room.currentMood = mood;
    if (category) room.topicCategory = category;
    room.suggestedPrompt = suggestedPrompt; // Nullable
    if (typeof emotionScore === 'number') room.emotionScore = emotionScore;
    
    // Reset the counters after a successful update
    room.messageCountSinceAnalysis = 0;
    room.lastAnalysisTime = Date.now();
  }
};



