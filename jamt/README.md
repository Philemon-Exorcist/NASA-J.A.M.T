# JAMT

Next.js app shell for the Mars Outpost Junior Astronaut Mission Trainer.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home page stays lightweight; the simulation is loaded only after choosing **Launch mission**.

## Routes and game bundle

- `/` - mission landing page
- `/play` - full-screen game view
- `public/game.html` - preserved standalone game bundle, served at `/game.html`

The original game is a compiled React/Three.js HTML file. The Next.js app currently hosts it unchanged in an iframe rather than attempting to reconstruct its missing source. The root-level `Mars-Outpost-Hands.html` remains the original copy.

## Follow-up work

Authentication and durable play-session tracking are not configured yet; they need a chosen identity provider and data store. The wrapper delays loading the game until launch, but does not reduce its 36 MB download or change in-game frame rate. Those optimizations require the game's source and asset pipeline.
