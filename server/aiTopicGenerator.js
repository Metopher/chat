import cron from 'node-cron';
import { createRoom, getAllRooms } from './roomManager.js';

const fallbackTopics = [
  { topic: "Is homework actually making us learn anything?", description: "Vent about school, stress, and if standardized testing actually matters." },
  { topic: "Best and worst internet trends right now", description: "Talk about TikTok, reels, cursed memes, and what's currently going viral." },
  { topic: "Dating in high school is a waste of time. Agree?", description: "Share relationship advice, terrible date stories, and crush dilemmas." },
  { topic: "Which game actually deserves Game of the Year?", description: "Argue about the sweatiest competitive games or the best story modes." },
  { topic: "What music artist is completely overrated?", description: "Hot takes on the music industry, concerts, and overplayed songs." },
  { topic: "How to deal with strict parents?", description: "Share survival strategies, curfew arguments, and grounding stories." }
];

export const generateTopics = async () => {
  try {
    const prompt = encodeURIComponent("Generate exactly 3 highly engaging, casual chat room debate topics specifically designed for teenagers in high school. Focus on real-world topics like internet culture, gaming, school drama, music, strict parents, or relationships. Make them relatable and polarizing. Format each line strictly as: 'Topic | Short 1-sentence description'. Do NOT use list numbers, bullet points, or any AI jargon.");
    const response = await fetch(`https://text.pollinations.ai/${prompt}`);
    
    if (!response.ok) {
      throw new Error(`Pollinations API returned ${response.status}`);
    }

    const topicsText = await response.text();
    const topicLines = topicsText.split('\n').map(t => t.trim()).filter(t => t.length > 0);
    
    const parsedTopics = topicLines.map(line => {
      const parts = line.split('|');
      if (parts.length >= 2) {
        return {
          topic: parts[0].trim(),
          description: parts.slice(1).join('|').trim()
        };
      } else {
        // Fallback if the AI didn't format correctly
        return {
          topic: line,
          description: "Join the discussion on this auto-generated topic."
        };
      }
    });

    // Ensure we got at least some topics
    if (parsedTopics.length > 0) {
      return parsedTopics.slice(0, 3);
    } else {
      throw new Error("Empty topics returned");
    }
  } catch (error) {
    console.error("Error generating topics via free API:", error.message, "- Using fallbacks.");
    const shuffled = fallbackTopics.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  }
};

export const startAiCronJob = (io) => {
  // Generate initial rooms on startup
  setTimeout(async () => {
      await createRooms(io);
  }, 1000);

  // Run every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    console.log("Cron triggered: Generating new AI topics...");
    await createRooms(io);
  });
};

const createRooms = async (io) => {
  const generatedTopics = await generateTopics();
  generatedTopics.forEach(item => {
      createRoom(item.topic, item.description);
  });
  
  // Broadcast new list to homepage
  io.to('home').emit('rooms_list', getAllRooms());
};
