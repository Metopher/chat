import { getRoom, updateRoomAiState } from './roomManager.js';

const fetchWithRetry = async (url, retries = 5) => {
    for (let i = 0; i < retries; i++) {
        const response = await fetch(url);
        if (response.status === 429) {
            console.log(`[AI Analyzer] Rate limited... waiting 2 seconds before retry ${i + 1}/${retries}`);
            await new Promise(r => setTimeout(r, 2000 + (Math.random() * 1000))); // Add jitter
            continue;
        }
        return response;
    }
    throw new Error("Max retries reached for Pollinations API");
};

export const analyzeConversation = async (messages) => {
  if (!messages || messages.length === 0) {
    return null; // Nothing to analyze
  }

  // Format messages into a string block
  const formattedMessages = messages.map(msg => 
    `[${new Date(msg.timestamp).toLocaleTimeString()}] ${msg.username}: ${msg.message}`
  ).join('\n');

  const promptStr = `
Analyze the following anonymous chat messages.

Return JSON with exactly these keys:
* "mood" (string, e.g. "Excited", "Debate", "Thoughtful", "Toxic", "Dying", etc.)
* "topic_category" (string, e.g. "Technology", "Gaming", "Philosophy", "Social Issues", "Entertainment", "Random")
* "updated_topic" (string, only provide if the conversation has clearly shifted to a new topic, otherwise empty string)
* "suggested_prompt" (a short, engaging question that could continue or provoke the discussion)
* "emotion_score" (integer from 0 to 100 representing the emotional positivity of the chat. 0 = extremely angry/toxic/sad, 100 = extremely happy/joyful/positive, 50 = neutral/thoughtful)

Output ONLY pure JSON. No markdown backticks, no explanatory text.

Messages:
${formattedMessages}
`;

  try {
    const encodedPrompt = encodeURIComponent(promptStr.trim());
    // Use json structure hint for pollinations
    const response = await fetchWithRetry(`https://text.pollinations.ai/${encodedPrompt}?json=true`);
    
    if (!response.ok) {
        throw new Error(`Pollinations API returned status: ${response.status}`);
    }

    const textResult = await response.text();
    
    // Attempt to cleanly parse the result, handling potential markdown wrappers
    let cleanJsonStr = textResult.trim();
    if (cleanJsonStr.startsWith('\`\`\`json')) {
        cleanJsonStr = cleanJsonStr.replace(/^\`\`\`json/, '').replace(/\`\`\`$/, '').trim();
    } else if (cleanJsonStr.startsWith('\`\`\`')) {
        cleanJsonStr = cleanJsonStr.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '').trim();
    }

    const data = JSON.parse(cleanJsonStr);

    return {
      mood: data.mood || "Unknown",
      category: data.topic_category || "General",
      updatedTopic: data.updated_topic && data.updated_topic.trim() !== "" ? data.updated_topic : null,
      suggestedPrompt: data.suggested_prompt || null,
      emotionScore: typeof data.emotion_score === 'number' ? data.emotion_score : 50
    };

  } catch (error) {
    console.error("AI Analysis Failed:", error.message);
    return null;
  }
};

export const handleAiAnalysisForRoom = async (roomId, io) => {
  const room = getRoom(roomId);
  if (!room || room.isAnalyzing || room.messageBuffer.length < 3) return; // Wait for a few messages to analyze

  room.isAnalyzing = true;

  try {
    const analysisResult = await analyzeConversation(room.messageBuffer);
    
    if (analysisResult) {
      updateRoomAiState(roomId, {
        topic: analysisResult.updatedTopic,
        mood: analysisResult.mood,
        category: analysisResult.category,
        suggestedPrompt: analysisResult.suggestedPrompt,
        emotionScore: analysisResult.emotionScore
      });

      // Announce the new state to the room
      io.to(roomId).emit('ai_state_update', {
        topic: analysisResult.updatedTopic ? analysisResult.updatedTopic : room.topic,
        mood: analysisResult.mood,
        category: analysisResult.category,
        suggestedPrompt: analysisResult.suggestedPrompt,
        emotionScore: analysisResult.emotionScore
      });
      
      // If we updated the topic, probably should tell home screen too
      if (analysisResult.updatedTopic) {
         // Optionally tell home.
      }
    }
  } finally {
     // Always clear lock
     const checkRoom = getRoom(roomId);
     if (checkRoom) checkRoom.isAnalyzing = false;
  }
};
