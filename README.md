# Emberfall Vale — Open World Expedition

A complete open-world browser game built for the make.fun
"best open world game" bounty. No build step, no network requests:
serve `game/` with any static HTTP server and open `index.html`.

Cross a 3800×2600 vale — sunset harbor, golden windmill, ember castle,
crystal cave, ember volcano and the summit shrine — on foot or riding
the sail cart. Follow the golden route, collect the 5 Ember Shards and
deliver them to the Summit Shrine. The world map (top-right, `M` for
full map) always shows the route, every landmark and your objective.

Controls: WASD / arrows or click-to-move, Shift to run, `E` collect,
`F` ride / exit the sail cart, `M` world map. Touch drag also moves.

Source layout: `game/src/world.js` (map, landmarks, route, scenery),
`game/src/render.js` (terrain, landmarks, hero, HUD, minimap),
`game/src/main.js` (game loop, movement, vehicle, quest, win state).
