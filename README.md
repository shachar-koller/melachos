# Melachos

Explore a flat voxel village and discover the 39 melachos of Shabbos. The village, player, animals, tools and pixel graphics are generated locally. No account or external asset server is required.

## Play

Open **Melachos.html** in a WebGL 2 browser, or run `npm ci` followed by `npm run dev` and follow the printed localhost link. The game starts in the Grain Fields. Click the sprout label to see the first lesson, or click the landscape to capture the mouse and walk to the planting plot.

Each station has two actions. Left-click to do the displayed action with the appropriate tool, which equips automatically. Right-click for an explanation and choose **Watch demo** or **Try it myself**. Both routes count as discoveries. Skipping a demo leaves an unfinished station available to retry.

| Control | Action |
| --- | --- |
| WASD, mouse | Move and turn |
| Space, Shift, Ctrl | Jump, sneak, sprint |
| Tab | Toggle first and third person |
| E, number keys, wheel | Inventory, select a slot, cycle the hotbar |
| M, J | Map or field book. Select an entry to track it or travel to it |
| Left click, right click | Perform an action or open the lesson |
| Enter, F, arrow keys | Keyboard alternatives for left click, right click and look |
| Esc, ? | Release the mouse or leave an overlay, open controls |
| Touch | Drag to look, steer with the thumb pad, tap the action buttons |

Away from stations, select wheat, wool or stone and aim at the ground. Right-click to build, left-click to break your blocks and middle-click to copy the targeted material. The village itself stays intact. Progress and up to 500 placed blocks are saved locally in the browser. The offline file and localhost have separate saves.

## Learning notes

The scenes represent weekday work. They introduce categories of creative work we refrain from on Shabbos. The game uses a common teaching list that counts ruling lines separately and groups salting with treating hides. The Shocheit demonstration uses symbolic tiles. The simplified examples are for study. Ask a qualified rabbi about practical observance.

The lesson outline draws on [Mishnah Shabbos 7:2](https://www.sefaria.org/Mishnah_Shabbat.7.2) and [Chabad’s overview of the 39 melachos](https://www.chabad.org/library/article_cdo/aid/102032/jewish/The-39-Melachot.htm).

## Development

Use a current Node.js LTS release. Run `npm run build` to type-check the TypeScript, produce the static site in `dist/` and regenerate the portable HTML. Run `npm test` with Google Chrome installed to run the Playwright walkthrough and capture screenshots in the ignored screenshots directory.

- `src/lessons.ts` contains the lesson descriptions, steps and locations.
- `src/workshop.ts` builds the before, intermediate and completed models.
- `src/world.ts` and `src/blocks.ts` generate the village and actors with Three.js.
- `src/build.ts` handles player-built blocks.
- `src/main.ts` handles the camera, input, UI, tutorial sequences and progress.

Three.js, Pixelify Sans and Nunito Sans are distributed under their respective licenses, included in the portable file.
