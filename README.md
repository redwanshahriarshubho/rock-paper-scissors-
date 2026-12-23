
# Rock Paper Scissors+

A web-based Rock-Paper-Scissors game with customizable moves, dynamic rules, cryptographic fairness verification (HMAC-SHA256) and a help chatbot.

**Live demo:** https://rock-paper-scissors-zm83.onrender.com
**Author:** T.M. Redwan Shahriar Shubho

## Features

- No registration or login. The game starts with Rock, Paper and Scissors.
- Settings page: add, remove and rename moves, and reorder them by drag and drop.
- Any odd number of moves, 3 or more. New moves get random names (Osiris, Phoenix, Borg, Dragon, ...).
- Dynamic rules computed by one general algorithm, with no hardcoded move names.
- Provably fair computer move using an HMAC commitment that the player can verify.
- Help bot that answers questions about the current game configuration.

## How the rules work

Moves are arranged in a circle in the order set on the Settings page. With N moves (N odd), each move beats the (N-1)/2 moves directly before it in the list and loses to the (N-1)/2 moves after it.

```
d = (player - computer + N) % N
win if 1 <= d <= (N-1)/2, draw if d == 0, otherwise lose
```

For `[Rock, Paper, Scissors]` this gives: Paper beats Rock, Scissors beats Paper, Rock beats Scissors. Reordering the moves changes the rules.

## How fairness verification works

1. The server picks the computer's move with `crypto.randomInt`.
2. The server generates a random 256-bit secret key and a random 128-bit nonce.
3. The commitment is `HMAC-SHA256(key, "<nonce>:<move name>")`. It is shown **before** the player chooses.
4. The player picks a move, and the computer can no longer change its choice.
5. The server reveals the key, the nonce and the computer's move.
6. The browser recalculates the HMAC with the Web Crypto API and compares it to the commitment.

The secret key lives only on the server (Node.js `crypto`) until the round ends.

## Help bot

Rule questions ("Does Paper beat Rock?", "What beats Fire?", "What is the best strategy?") are answered by the same rules algorithm the game uses, so answers are always exact and always match the current configuration.


## Tech stack

- Client: React, Vite, Tailwind CSS
- Server: Node.js, Express
- Crypto: Node.js `crypto` (server), Web Crypto API (browser)

## Project structure

```
rock-paper-scissors/
├── package.json
├── server/
│   ├── server.js
│   ├── routes/        game.js, chatbot.js
│   └── utils/         hmac.js, gameRules.js
└── client/
    └── src/
        ├── App.jsx, main.jsx, index.css
        ├── components/  Game, GameResult, MoveCard, Settings, ChatBot, FairnessVerification
        └── utils/       gameRules.js, moveGenerator.js, api.js
```

## Run locally

Requires Node.js 18 or newer.

```bash
npm run install:all

# terminal 1
npm run dev:server     # http://localhost:5000

# terminal 2
npm run dev:client     # http://localhost:5173
```

Open http://localhost:5173.

## Deploy (Render)

- Build command: `npm run build`
- Start command: `npm start`


The Express server serves the built React app, so the whole project runs as one web service.