# Anonymous Chat Rooms

Short-lived, anonymous group chats on AI-generated topics.

- **Anonymous:** every visitor gets a random name (for example "Teal Brave Otter").
- **Topic rooms:** new rooms are created on a schedule, each with a topic written by an AI.
- **Timed:** a room lasts 10 minutes. With 3 minutes left, people can vote to extend it by 10 more; a majority wins. Rooms hold up to 10 people.
- **AI room mood:** an AI reads the conversation and updates the room's topic, mood and a suggested prompt.
- **Real time:** messages, user counts, votes and timers update live over Socket.IO.

## Stack

| Part | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS, Socket.IO client |
| Backend | Node.js, Express, Socket.IO, node-cron |
| Data | Supabase |
| AI | Pollinations text API |

## Run locally

Create `server/.env`:

```
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
PORT=3000
```

Then:

```bash
cd client && npm install && npm run dev      # frontend
cd server && npm install && npm start        # backend, in a second terminal
```

## Deploy

`npm run render-build` builds the frontend and installs the server; `npm start` serves both from the Express server (configured for Render).

`server/wipeAccounts.js` and `server/testAi.js` are one-off maintenance and testing scripts, not part of the app.
