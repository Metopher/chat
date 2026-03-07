const fetchWithRetry = async (url, retries = 3) => {
    for (let i = 0; i < retries; i++) {
        const response = await fetch(url);
        if (response.status === 429) {
            console.log(`Rate limited... waiting 2 seconds before retry ${i + 1}/${retries}`);
            await new Promise(r => setTimeout(r, 2000));
            continue;
        }
        return response;
    }
    throw new Error("Max retries reached");
};

const test = async () => {
    const promptStr = `
Analyze the following anonymous chat messages.

Return JSON with exactly these keys:
* "mood" (string)
* "topic_category" (string)
* "emotion_score" (integer 0 to 100 representing positive emotion vs negative emotion)

Output ONLY pure JSON. No markdown backticks, no explanatory text.

Messages:
[10:00:00] User1: I hate this game so much
[10:00:10] User2: It's literally the worst
`;

    const encodedPrompt = encodeURIComponent(promptStr.trim());
    const response = await fetchWithRetry(`https://text.pollinations.ai/${encodedPrompt}?json=true`);
    const textResult = await response.text();
    console.log("RAW RESPONSE:");
    console.log(textResult);
};

test();
