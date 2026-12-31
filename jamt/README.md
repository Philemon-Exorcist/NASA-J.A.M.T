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

Google sign-in is optional; guest play remains available. Large game media is served separately from `public/game-assets` instead of blocking the initial HTML parse as embedded base64. The browser still downloads those assets to render the full simulation, and this does not change in-game frame rate.

On phones and touch devices, the 3D mission HUD includes dual movement/look pads and an Arrange HUD mode. Players can drag the movement stick, look pad, and action button into a comfortable position; the layout is saved on that device.

## Play completion analytics

The game sends a `level_complete` event to Google Analytics 4 when the Suit-up mission is completed. The event includes `level_id`, `level_name`, and `play_mode` (`google`, `guest`, or `unknown`). Set `GA_MEASUREMENT_ID` to the web stream's `G-...` measurement ID in the deployment environment to enable collection. Without that value, analytics stays disabled.
