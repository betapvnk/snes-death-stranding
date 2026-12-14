# Death Stranding 16-bit Demake - Prologue + Episode 1: Bridget (alpha)

Fan-made tribute demo. HTML5 canvas, no build step. Open `index.html` via any static server.

Controls: D-pad / WASD / arrows = move, SPACE or SCAN = Odradek scan, E or GRAB/SELECT = pick up cargo / select / next, SHIFT or BREATH = hold breath, M = mute, ESC = skip cutscene.

URL tests: `?scene=title|intro|fragile|gameplay|higgs|complete` (optional `&beat=N&ff=SECONDS`, gameplay `&at=x,y&scan=1`).

Episode 1: MAP (Tab/P) = Cufflinks route planner (tap to drop waypoints, SCAN makes the route glow), JOG (J) = walk/jog toggle, LADDER (L or GRAB at a ledge/stream) = place a ladder (saved in localStorage). RPG stats (Porter Level, Likes, Carry Cap, Endurance, Balance) persist in localStorage.

More URL tests: `?scene=ep1-deadman|ep1-bridget|ep1-gameplay|ep1-incinerator|ep1-complete` (gameplay: `&reset=1&map=1&jog=1&at=x,y`).

## Episode 2: Amelie (open world, v8)
- `?scene=ep2-title` title card, `?scene=ep2-open` open-world Eastern Region (`&at=x,y` tile coords, `&reset=1` clears the EP2 save).
- 160x128 tiles in 16x16 chunks; terrain from seeded noise plus authored region shapes; only chunks near Sam are generated, flat ground cached in a 12-chunk LRU.
- Orders: No.4 Capital Knot -> Waystation, No.5 -> Distribution Center, optional No.9 -> Wind Farm, No.14 -> Port Knot.
- MULE camps (sensor pings + vision cones, "!" alert, cargo knocked loose), tall grass + CROUCH, BT zones with Timefall + BREATH, SCAN radar blips, Cufflinks map with waypoints, ladders over ravines (saved per chunk).
