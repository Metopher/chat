import cron from 'node-cron';
import { createRoom, getAllRooms } from './roomManager.js';

const fallbackTopics = [
  { topic: "Is AI going to replace software developers?", description: "Debate the future of programming in the age of advanced language models." },
  { topic: "Best games released this year", description: "Discuss and rank the top video game releases of the current calendar year." },
  { topic: "What technology will change the world next?", description: "Speculate on emerging tech trends like quantum computing or brain-computer interfaces." },
  { topic: "What is the most overrated social media platform?", description: "Share your thoughts on which popular social network doesn't live up to the hype." },
  { topic: "Is remote work actually better for productivity?", description: "Weigh the pros and cons of working from home versus traditional office settings." },
  { topic: "What movie ending completely ruined the film for you?", description: "Vent about cinematic plot twists or conclusions that fell flat." }
];

export const generateTopics = async () => {
  try {
    const prompt = encodeURIComponent("Generate exactly 3 engaging chat room debate topics, each with a short, captivating 1-sentence description. Format each line strictly as: 'Topic Name | Description'. Do NOT use list numbers, bullet points, or any other extra text.");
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
