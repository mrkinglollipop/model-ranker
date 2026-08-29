# Matt's model ranker

Personal drag-and-drop tier list. I rank frontier models the way I actually feel about them, not how a leaderboard says I should.

Tiers are S+, S, A, B, C, D, F. The board starts on my ranking. Tiles I did not place sit in Unranked.

## Run it

```bash
npm install
npm run dev
```

Opens on [http://127.0.0.1:43147](http://127.0.0.1:43147).

```bash
npm run test
npm run build
npm run preview
```

Static build. No login, no backend, no analytics. The ranking lives in `localStorage`. Copy link encodes the current board in the URL. PNG dumps the board for a post.

Reset restores my ranking. Models I added stay unless I confirm a wipe.

## Stack

Vite, React, TypeScript, Tailwind, dnd-kit.
