# Melachos

Explore a 3D village and discover the 39 melachos of Shabbos through weekday examples. All scenery, models and lessons are included locally. No account is required.

## Play

Open **Melachos.html** in a WebGL 2 browser. For a local web server, run `npm ci` followed by `npm run dev` and follow the printed localhost link.

Press **P** or tap **Character** to choose Charedi, Chassid, Dati Leumi or the original Villager. New players start as the Chassid. The game saves your choice in this browser. Press **Tab** or tap **Perspective** to cycle through first person, behind your character and facing your character. In the front view, walking forward brings your character toward you. Tools and station actions still follow the direction your character faces.

The first road has bread-making on the left (1–11) and the whole cloth sequence on the right (12–24). Walk up the bread side and back down the cloth side. Cross at the south end to find leather (25–31) and the remaining tables (32–39). You can start anywhere.

Click the sprout label to see the first lesson or click the landscape to capture the mouse and walk to the planting plot. At a table, left-click, press **Enter** or tap **Use** to start the action right there in the village. You can walk around the table, look around or switch perspective while it plays. Click again for the second action. If the first action is still playing, the second will follow it. Click a third time during either step to play the rest at **2×**. Once the result is visible, click once to reset the materials and again to start at normal speed. Your discovery stays saved.

Press **Q** or tap **Close-up** to see the same action in detail. Drag the model to turn it, zoom with the wheel or + and −, and drag the slider to examine any part of the action. **Space** pauses and resumes playback. After the first step it repeats that step. At the result it resets the station. Walk away, press **Esc** or tap **Village** to return to the same spot.

Press **V** or tap **Demo** to watch both steps automatically. Right-click for a lesson with a source link, then choose **Watch demo** or **Try it myself**. You can also start a demo from any lesson in the map or field book.

**Watch demo** shows each movement at the same pace as in the village, with extra time to read the captions. A line points to the part that is changing. Drag to rotate the model, use the wheel or + and − to zoom, and reset the camera with ⟲. Toggle the labels with Aa. Drag the timeline to pause on a specific moment. Use **Before** and **After** to compare the starting material with the result. These buttons pause the demo without marking the lesson complete. Switch between normal, double, half and quarter speed with the speed button. Space pauses or continues, the left and right arrows move one second, and R replays. Press Esc to leave early and retain your previous progress. Watching to the end completes that lesson and returns you to the same spot in the village.

The gold diamond on the minimap marks your next undiscovered melacha, or the destination you chose to track. North stays up and the white arrow turns with you. Finishing a lesson saves progress, updates the minimap and leaves you free to walk. Revisit a finished station to replay it.

| Control | Action |
| --- | --- |
| WASD, mouse | Move and turn |
| Space, Shift, Ctrl | Jump, sneak, sprint |
| Tab | Cycle first person, rear view and front view |
| P | Choose a character |
| Hold C | Zoom in and hide your hand, prompt and station label |
| Q | Enter or leave an interactive close-up at a table |
| V | Watch the nearby melacha in close-up |
| M, J | Open the map or field book. Select an entry to track it or travel to it |
| Left click, right click | Perform an action or open the lesson |
| Enter, F, arrow keys | Keyboard alternatives for left click, right click and look |
| Esc, ? | Release the mouse or leave an overlay, open controls |
| Touch | Drag to look, steer with the thumb pad, tap the action buttons |


## Learning notes

The game follows [Mishnah Shabbos 7:2](https://www.sefaria.org/Mishnah_Shabbat.7.2) and the discussion on [Shabbos 73a](https://www.sefaria.org/Shabbat.73a) through [75b](https://www.sefaria.org/Shabbat.75b). Each station gives a Hebrew name and a daf to study. The two prompts are stages of a visual demonstration. They do not define a minimum measure of liability. The scenes simplify the work and the passage of time. Ask a qualified rabbi about practical observance.

| Stations | Map heading | Study focus |
| --- | --- | --- |
| 1–11 | Sidura d’Pas | The order of making bread. [Shabbos 73b](https://www.sefaria.org/Shabbat.73b) explains sowing before plowing. [Shabbos 74b](https://www.sefaria.org/Shabbat.74b) explains why the Mishnah mentions baking when dyes were cooked in the Mishkan. |
| 12–24 | Sidura d’Beged | From shearing to a repairable seam. See [Shabbos 105a](https://www.sefaria.org/Shabbat.105a) on weaving and heddles and [74b](https://www.sefaria.org/Shabbat.74b) on knots and stitches. |
| 25–31 | Sidura d’Or | The Mishnah’s deer sequence. [Shabbos 106b](https://www.sefaria.org/Shabbat.106b) discusses confinement. [75a](https://www.sefaria.org/Shabbat.75a) distinguishes taking life and the additional issue of coloring. [75b](https://www.sefaria.org/Shabbat.75b) counts salting with tanning and adds ruling lines. |
| 32–33 | Writing | Two letters and erasing for new writing. See [Shabbos 103a](https://www.sefaria.org/Shabbat.103a) and [75b](https://www.sefaria.org/Shabbat.75b). |
| 34–37 | Building and fire | Building, demolition, extinguishing and kindling. See [Shabbos 102b](https://www.sefaria.org/Shabbat.102b) and [31b](https://www.sefaria.org/Shabbat.31b). |
| 38–39 | Finishing and Hotza’ah | Finishing a stone and transferring between domains. See [Shabbos 75b](https://www.sefaria.org/Shabbat.75b) and [2a](https://www.sefaria.org/Shabbat.2a). |

Rav Pappa explicitly uses the bread sequence on Shabbos 74b. The other map headings are teaching labels for consecutive groups in the Mishnah. The Shocheit animation depicts the captured deer being slaughtered. The hide remains on the body until the separate Mafshit lesson. This illustrates the Shabbos category of netilas neshama. It is not training in the laws or practice of shechita.

## Plans

Give each melacha a short, self-contained minigame that makes its defining action more engaging. A player should be able to complete any individual melacha quickly, without first completing other lessons, gathering resources or working through a progression system. Keep the lesson and demonstration available for players who want more context.

Use interactions that fit the work being illustrated: aim seeds into a furrow, time a cut or strike, guide a thread through a weave, or place a building piece in position. Each minigame should have clear instructions, quick feedback and an immediate retry. Keep the number of actions small and the difficulty forgiving, so the challenge reinforces the concept without slowing down exploration. Support mouse, keyboard and touch controls.

## Development

Use a current Node.js LTS release. Run `npm run build` to type-check the TypeScript, produce the site in `dist/` and regenerate the portable HTML. With Google Chrome installed, run `npm test` for a 39-station walkthrough and `node tests/look.mjs` for offline desktop and touch-layout checks. Screenshots go into the ignored screenshots directory. With the dev server on port 5173, run `node tests/review.mjs 0 11` to capture both stages of any zero-based station indices.

Run `node tests/study.mjs 6 18 22` to check demo controls and save four frames for each of those stations. Set `OFFLINE=1` to test the portable file, `MOBILE=1` for a phone viewport or `FRAMES=2,5,6,9,10` for specific times in seconds.

- `src/lessons.ts` contains explanations, source references, captions, coordinates and the time in seconds for each movement.
- `src/playback.ts` handles step timing, queueing, speed and reset in both interactive views and calculates the Watch timeline.
- `src/atlas.ts` draws the shared terrain, minimap and full map.
- `src/workshop.ts`, `src/grain.ts` and `src/fibers.ts` draw the stations in both modes. Each action uses progress from 0 to 1 or 1 to 2 so seeking back and forth rebuilds the same pose.
- `src/study.ts` handles close-up camera framing, labels, playback and scrubbing.
- `src/model.ts` and `src/sculpt.ts` load and shade the shared meshes. `src/contacts.ts` adds contact shadows in close-ups and demos.
- `src/perspective.ts` handles the three camera views and keeps front-view aiming aligned with the player.
- `src/characters.ts` draws the picker from the playable models and stores your choice. `src/wardrobe.ts` supplies their outfits.
- `src/figures.ts` assembles the player and worker. `src/equipment.ts` builds the first-person hand.
- `src/actors.ts` poses the animals. `src/deer.ts` supplies a common surface and coat pattern for the deer and the removable hide.
- `src/world.ts` and `src/nature.ts` generate the village and landscape.
- `src/build.ts` and `src/blocks.ts` handle player-built blocks.
- `src/main.ts` handles the camera, input, UI, tutorial sequences and progress.

### Editing the models

The editable Blender 4.3.2 files use local coordinates. Keep the object names and origins when editing. The game supplies placement, scale and colors. [Storyboards and source notes](STORYBOARDS.md) cover the nine hand demonstrations.

| Blender source | Contents | Export |
| --- | --- | --- |
| `art/workshop.blend` | Animal bodies, spindle, shared tools and flexible cloth and leather | `src/workshop-meshes.json` |
| `art/textiles.blend` | Fleece, comb, shuttle, bobbin, loom supports, needle and cord guides | `src/textile-meshes.json` |
| `art/exhibits.blend` | Crops, baking tools, textile fittings, hide work, writing, stonework, fire and carrying | `src/exhibit-meshes.json` |
| `art/actions.blend` | Hands, tools, gate, worker control and eight animation tracks shared by nine lessons | `src/action-meshes.json` and `src/action-tracks.json` |
| `art/figures.blend` | Face, hair, payos, short and full beards, hats, tailored sleeves, pockets, buttons, footwear, wrist, seed pouch, hoe blade and wheat leaves | `src/figure-meshes.json` |
| `art/hand.blend` | First-person right hand, nails, cuff and sleeve | `src/hand-meshes.json` and `src/hand-colors.json` |

The first-person hand is separate from the character and lesson models. Its exporter bakes contact shadows into the skin and nail colors from the Blender `Tone` attribute.

The character models use original geometry and procedural textures. Clothing references from Wikimedia Commons include the [shtreimel](https://commons.wikimedia.org/wiki/File:Shtreimel.jpg), [fur rim](https://commons.wikimedia.org/wiki/File:Yoav_0681.jpg), [long coats](https://commons.wikimedia.org/wiki/File:Grand_Rebbes.jpg), [fedora](https://commons.wikimedia.org/wiki/File:Borsalino_fedora.jpg), [Charedi dress in Jerusalem](https://commons.wikimedia.org/wiki/File:Haredi_(Orthodox)_Jewish_Couples_at_Bus_Stop_-_Outside_Old_City_-_Jerusalem_(5684561290).jpg), [knitted kippah](https://commons.wikimedia.org/wiki/File:Kippa.jpg) and [techelet](https://commons.wikimedia.org/wiki/File:Tzitzit_tchelet.jpg). The game runs offline without fetching these photos.

The game includes the baked stone and clay texture. To regenerate it, run `python3 scripts/surface.py` with Pillow installed.

In the Actions scene, frames 0, 100 and 200 are the start, the end of the first action and the result. Edit the local location curves in the Graph Editor. The stage parents arrange the parts for viewing. The exporter samples the local positions on every frame. The pick control follows the stone, and the turns control sets the knot phase, hand lift and finger opening. Matir plays those movements backwards. The game interpolates the samples and calculates the cloth, cord, grain and hand contacts from the same progress in both modes.

From the repository root, run the export command for each scene you edited. **Keep the `-- export` argument.** Omitting it regenerates the scene and overwrites hand edits.

```sh
blender -b art/workshop.blend --python-exit-code 1 -P scripts/model-assets.py -- export
blender -b art/textiles.blend --python-exit-code 1 -P scripts/textiles.py -- export
blender -b art/exhibits.blend --python-exit-code 1 -P scripts/exhibits.py -- export
blender -b art/actions.blend --python-exit-code 1 -P scripts/actions.py -- export
blender -b art/figures.blend --python-exit-code 1 -P scripts/figures.py -- export
blender -b art/hand.blend --python-exit-code 1 -P scripts/hand.py -- export
node tests/meshes.mjs
node tests/actions.mjs
node tests/playback.mjs
node tests/knot.mjs
node tests/perspective.mjs
npm run build
```

The mesh test checks closed surfaces, triangle orientation, collapsed faces after compression and alignment between the deer and hide. The knot test checks the length of each cord and clearance between them throughout the motion. Use Node 24 or later to run the mesh, knot and perspective tests directly against TypeScript. Playing and building the game use the saved meshes and require no Blender installation.

## Credits

The portable file includes licenses for Three.js and Nunito Sans. The landscape uses [Poly Haven CC0 assets](https://polyhaven.com/license), converted to WebP for local play.

- [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)
- [Grass Ground](https://polyhaven.com/a/grass_ground), [Grass Path 2](https://polyhaven.com/a/grass_path_2) and [Farm Soil](https://polyhaven.com/a/farm_soil)
- [Tree Bark 03](https://polyhaven.com/a/tree_bark_03) and [Rough Wood](https://polyhaven.com/a/rough_wood)
- [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02), [White Plaster Rough 01](https://polyhaven.com/a/white_plaster_rough_01) and [Old Stone Wall](https://polyhaven.com/a/old_stone_wall)
