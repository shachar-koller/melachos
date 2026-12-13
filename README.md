# Melachos

Explore a 3D village and discover the 39 melachos of Shabbos through weekday examples. All scenery, models and lessons are included locally. No account is required.

## Play

Open **Melachos.html** in a WebGL 2 browser. For a local web server, run `npm ci` followed by `npm run dev` and follow the printed localhost link.

Click the sprout label to see the first lesson or click the landscape to capture the mouse and walk to the planting plot. Left-click to carry out each of the two actions. The tool equips automatically. Right-click for a lesson with a source link, then choose **Watch demo** or **Try it myself**. You can also start a demo from any lesson in the map or field book.

**Watch demo** opens an 18-second close-up with captions for both steps. A line points to the part that is changing. Drag to rotate the model, use the wheel or + and − to zoom, and reset the camera with ⟲. Toggle the labels with Aa. Drag the timeline to pause on a specific moment. Switch between normal, half and quarter speed with the speed button. Space pauses or continues, the left and right arrows move one second, and R replays. Press Esc to leave early and retain your previous progress. Watching to the end completes that lesson and returns you to the same spot in the village.

The gold diamond on the minimap marks your next undiscovered melacha, or the destination you chose to track. North stays up and the white arrow turns with you. Finishing a lesson saves progress, updates the minimap and leaves you free to walk. Revisit a finished station to replay it.

| Control | Action |
| --- | --- |
| WASD, mouse | Move and turn |
| Space, Shift, Ctrl | Jump, sneak, sprint |
| Tab | Toggle first and third person |
| Hold C | Zoom in and hide your hand and the station label |
| E, number keys, wheel | Inventory, select a slot, cycle the hotbar |
| M, J | Open the map or field book. Select an entry to track it or travel to it |
| Left click, right click | Perform an action or open the lesson |
| Enter, F, arrow keys | Keyboard alternatives for left click, right click and look |
| Esc, ? | Release the mouse or leave an overlay, open controls |
| Touch | Drag to look, steer with the thumb pad, tap the action buttons |

Away from stations, select wheat, wool or stone and aim at the ground. Right-click to build, left-click to break your blocks and middle-click to copy the targeted material. The village itself stays intact. Progress and up to 500 blocks are saved in the browser. The offline file and localhost have separate saves.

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

## Development

Use a current Node.js LTS release. Run `npm run build` to type-check the TypeScript, produce the site in `dist/` and regenerate the portable HTML. With Google Chrome installed, run `npm test` for a 39-station walkthrough and `node tests/look.mjs` for offline desktop and touch-layout checks. Screenshots go into the ignored screenshots directory. With the dev server on port 5173, run `node tests/review.mjs 0 11` to capture both stages of any zero-based station indices.

Run `node tests/study.mjs 6 18 22` to check demo controls and save four frames for each of those stations. Set `OFFLINE=1` to test the portable file, `MOBILE=1` for a phone viewport or `FRAMES=2,7,9,14,17` for specific times in seconds.

- `src/lessons.ts` contains explanations, source references, captions and coordinates.
- `src/atlas.ts` draws the shared terrain, minimap and full map.
- `src/workshop.ts`, `src/grain.ts` and `src/fibers.ts` draw the stations in both modes. Each action uses progress from 0 to 1 or 1 to 2 so seeking back and forth rebuilds the same pose.
- `src/study.ts` handles close-up camera framing, labels, playback and scrubbing.
- `src/model.ts`, `src/actors.ts`, `src/world.ts` and `src/nature.ts` generate the models and landscape.
- `src/build.ts` and `src/blocks.ts` handle player-built blocks.
- `src/main.ts` handles the camera, input, UI, tutorial sequences and progress.

## Credits

The portable file includes licenses for Three.js and Nunito Sans. The landscape uses [Poly Haven CC0 assets](https://polyhaven.com/license), converted to WebP for local play.

- [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)
- [Grass Ground](https://polyhaven.com/a/grass_ground), [Grass Path 2](https://polyhaven.com/a/grass_path_2) and [Farm Soil](https://polyhaven.com/a/farm_soil)
- [Tree Bark 03](https://polyhaven.com/a/tree_bark_03) and [Rough Wood](https://polyhaven.com/a/rough_wood)
- [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02), [White Plaster Rough 01](https://polyhaven.com/a/white_plaster_rough_01) and [Old Stone Wall](https://polyhaven.com/a/old_stone_wall)
