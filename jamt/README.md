# JAMT

Next.js app shell for the Mars Outpost Junior Astronaut Mission Trainer.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to load the simulation directly.

## Routes and game bundle

- `/` - serves the game directly
- `/play` - compatibility route that serves the same game
- `public/game.html` - preserved standalone game bundle, served at `/game.html`

The original game is a compiled React/Three.js HTML file. The Next.js routes rewrite to it directly, with no extra landing page, iframe, or app toolbar. The root-level `Mars-Outpost-Hands.html` remains the original copy.

## Follow-up work

Authentication and durable play-session tracking are not configured yet; they need a chosen identity provider and data store. Direct routing removes the extra app-screen delay, but does not reduce the game's 36 MB download or change in-game frame rate. Those optimizations require the game's source and asset pipeline.
