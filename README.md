# Drift Rivals

A browser drift-racing game. Play the hosted build at [Drift Rivals](https://drift-rivals-28232.web.app/) or run `python -m http.server 8765 --bind 127.0.0.1` from the project directory and open `http://localhost:8765/`.

- `index.html`: page layout and menus
- `game.js`: game logic, track editor and rendering
- `styles.css`: styling
- `online.js`: Firebase authentication, online rooms, leaderboards and shared ghosts

## Modes

- **Play → Local** supports one or two players on one keyboard, with zero to four CPU rivals. The browser remembers your local race setup.
- **Play → Online** uses email verification and a public nickname. Create a two-player room and share the code, or play solo time attack. Time attack ranks best laps and disables contact between cars. Classic races have contact and rank by finish time.
- **Records** brings together local fastest laps and the online top ten for each built-in circuit. **Race ghost** replays a ranked lap alongside your solo time attack.
- **Settings** contains window controls, the graphics quality, sound options, checkpoint rings, and keyboard bindings.
- **Graphics quality** (in Settings) is Standard unless changed. High needs WebGL 2 and affects the 3D and Follow views: full resolution with smoothed edges, close-up detail on every road surface and terrain, and sun shadows ray traced on the graphics card against the cars and scenery (ground slopes do not cast shadows, in either mode). If the frame rate drops it lowers its resolution by itself. The choice is remembered.
- **Circuits** include scaled real ones: Monza, Ušće and Rallycross (based on Lydden Hill, asphalt and gravel, half size, with an added chicane, jump and banked corner). Banked is a made-up seaside circuit in the spirit of Zandvoort, with several banked corners, and Rally is a made-up gravel stage through a hilly forest.
- **Track editor** supports large maps, overpasses, road surfaces that can change from section to section (asphalt, gravel with 25% less grip, snow with 50% less grip), road heights up to 20 m and banking up to 20° at each track point (leaning into a corner gives more grip, leaning away gives less; uphill slows cars and downhill speeds them up, and a sharp crest taken at speed sends them flying), a choice of terrain around the track (classic, forest, mountain, city, seaside, futuristic), and Blender imports. See [3D maps](maps/README.md).

Online time-attack results are tied to the verified account that submitted them. The browser runs the physics and times each lap, so this leaderboard is intended for casual competition.

## Windows test build

Run `./tools/build-windows.ps1` in PowerShell on Windows to build `dist/DriftRivals.exe`. The build downloads the pinned Three.js assets. The executable embeds the game and opens it in your default browser at `http://127.0.0.1:8766/`. Local races can run offline. Online features require internet.

## Firebase deployment

Use a current Firebase CLI with access to `drift-rivals-28232`. Deploy with `firebase deploy --only hosting,database,auth --project drift-rivals-28232`. Hosting prepares its public files under `dist/hosting`, and online data uses the project's Realtime Database in `europe-west1`.
- `maps/`: 3D maps made in Blender (`.glb`) and how to make your own, see [maps/README.md](maps/README.md)
- `tools/make-sample-map.ps1`: builds the sample map `maps/sample-hills.glb`
