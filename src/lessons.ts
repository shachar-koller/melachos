// The order follows the familiar list with mesarteit counted separately.
const rows = [
  [
    'Zoreia',
    'Planting',
    'Planting means putting a seed in the ground so it can grow. The planting happens now, even though the shoot appears much later.',
    'Sow the seeds',
    'Cover the seeds',
    1,
  ],
  [
    'Choresh',
    'Plowing',
    'Plowing prepares the ground for planting. Watch the tool loosen the hard soil and leave a groove called a furrow.',
    'Break the soil',
    'Dig a furrow',
    2,
  ],
  [
    'Kotzeir',
    'Reaping',
    'Cutting a stalk separates it from the ground that feeds it. Picking fruit from a tree is another example.',
    'Cut the first row',
    'Harvest the rest',
    2,
  ],
  [
    'Me’ameir',
    'Gathering',
    'Collecting scattered crops where they grew brings them together into a single harvest.',
    'Gather the stalks',
    'Bundle the wheat',
    3,
  ],
  [
    'Dash',
    'Threshing',
    'Each head of wheat holds edible kernels inside papery husks. Threshing knocks the kernels free.',
    'Strike the wheat heads',
    'Release the last kernels',
    3,
  ],
  [
    'Zoreh',
    'Winnowing',
    'Winnowing uses moving air to separate grain from chaff, the light bits of husk left after threshing.',
    'Toss the grain',
    'Let the wind carry off the chaff',
    3,
  ],
  [
    'Boreir',
    'Selecting',
    'Selecting means separating things that are mixed together. Here a hand picks stones out of grain. In winnowing, wind does the separating.',
    'Pick out a stone',
    'Remove the remaining stones',
    0,
  ],
  [
    'Tochein',
    'Grinding',
    'Grinding breaks large pieces into tiny ones. Watch the same kernels go from grain to fragments to flour.',
    'Crack the kernels',
    'Grind into flour',
    0,
  ],
  [
    'Merakeid',
    'Sifting',
    'Sifting separates a mixture by size. Bran is the coarse outer layer of the grain. Its flakes are too large to pass through the mesh.',
    'Lift the sieve',
    'Sift the flour',
    0,
  ],
  [
    'Losh',
    'Kneading',
    'Adding water to loose flour and mixing it binds the particles into a single mass of dough.',
    'Add water',
    'Knead the dough',
    0,
  ],
  [
    'Ofeh',
    'Baking',
    'Baking uses heat to turn soft dough into bread. Cooking other foods also belongs to this category.',
    'Load the oven',
    'Bake the loaf',
    0,
  ],
  [
    'Gozeiz',
    'Shearing',
    'Shearing separates wool from a sheep. These fibers will become the raw material for cloth.',
    'Shear the back',
    'Shear the sides',
    4,
  ],
  [
    'Melabein',
    'Laundering',
    'Washing takes dirt out of the fibers. Cleaning a stained garment is related to this work.',
    'Soak the wool',
    'Wash out the dirt',
    5,
  ],
  [
    'Menapeitz',
    'Combing',
    'Combing untangles clumps of wool and lines up the fibers so they can be spun.',
    'Comb the right half',
    'Comb the left half',
    5,
  ],
  [
    'Tzoveia',
    'Dyeing',
    'A lasting change in color turns plain wool into colored wool for fabric.',
    'Dip in blue dye',
    'Lift out the wool',
    5,
  ],
  [
    'Toveh',
    'Spinning',
    'Spinning twists short, loose wool fibers into a single long thread. The twist helps the fibers grip one another so the thread holds together.',
    'Twist the fibers',
    'Wind the thread',
    5,
  ],
  [
    'Meisach',
    'Warping',
    'Warping means stretching threads tightly between the bars of a loom. These lengthwise threads are called the warp.',
    'Stretch the first threads',
    'Complete the warp',
    5,
  ],
  [
    'Oseh Batei Nirin',
    'Making heddles',
    'A heddle is a loop around a thread on the loom. Pulling the loops separates some threads from the others so a new thread can pass through.',
    'Make a loop',
    'Form a second loop',
    5,
  ],
  [
    'Oreig',
    'Weaving',
    'Weaving turns separate threads into cloth. A shuttle carries a thread across the upright threads, passing over one and under the next.',
    'Pass the shuttle',
    'Weave another row',
    5,
  ],
  [
    'Potzeia',
    'Unweaving',
    'Taking threads out of a weave can undo a mistake so the fabric can be woven correctly.',
    'Free a loose row',
    'Undo the flawed weave',
    4,
  ],
  [
    'Kosheir',
    'Tying',
    'Tying makes a lasting knot. Follow the two ends as they cross and tighten together.',
    'Cross the cords',
    'Tie a lasting knot',
    0,
  ],
  [
    'Matir',
    'Untying',
    'Untying undoes a lasting knot. Watch the ends move back through the knot until the cords separate.',
    'Loosen the knot',
    'Separate the cords',
    0,
  ],
  [
    'Tofeir',
    'Sewing',
    'Sewing joins pieces of fabric with thread. Watch two stitches cross the seam and the ends get secured so they cannot slip out.',
    'Make one stitch',
    'Add the second stitch and secure it',
    5,
  ],
  [
    'Koreia',
    'Tearing',
    'Tearing opens the cloth so it can be repaired. Here the tear makes room for two new stitches.',
    'Open the seam',
    'Tear along the join',
    4,
  ],
  [
    'Tzad',
    'Trapping',
    'The Mishnah gives the example of trapping a deer. The pen must be small enough that the deer can be caught there without another chase.',
    'Bring the gate across',
    'Close the pen',
    0,
  ],
  [
    'Shocheit',
    'Slaughtering',
    'The deer has already been trapped. This melacha is taking an animal’s life. Removing the hide is a separate activity.',
    'Bring the captured deer to rest',
    'Slaughter the deer',
    0,
  ],
  [
    'Mafshit',
    'Removing a hide',
    'The animal is already dead. Mafshit separates its hide from the flesh. Preserving the detached hide comes next.',
    'Lift the edge of the hide',
    'Separate the hide',
    0,
  ],
  [
    'Me’abeid',
    'Tanning',
    'Tanning treats an animal skin so it will keep instead of spoiling. Here salt helps preserve the hide.',
    'Salt the hide',
    'Finish the treatment',
    0,
  ],
  [
    'Memacheik',
    'Smoothing',
    'Removing the remaining hair and rough spots from the hide leaves its surface smooth. Compare this with cutting leather to a particular size.',
    'Remove the remaining hair',
    'Smooth the surface',
    0,
  ],
  [
    'Mesarteit',
    'Ruling lines',
    'A straight guideline marks where a piece of leather should be cut or where text should be written.',
    'Align the ruler',
    'Trace a guideline',
    0,
  ],
  [
    'Mechateich',
    'Cutting to size',
    'The desired measurement matters. Here a piece of leather is cut to fit an exact width.',
    'Mark the width',
    'Cut to the line',
    4,
  ],
  [
    'Koseiv',
    'Writing',
    'Writing creates meaningful marks. Here two Hebrew letters appear, starting on the right.',
    'Write the first letter',
    'Add a second letter',
    0,
  ],
  [
    'Mocheik',
    'Erasing',
    'Removing marks makes room for new writing. Here the old pair of letters must be replaced.',
    'Erase one letter',
    'Clear the writing space',
    0,
  ],
  [
    'Boneh',
    'Building',
    'Joining materials to make a lasting structure is building. Each course of stones adds to the wall.',
    'Lay the foundation',
    'Build up the wall',
    7,
  ],
  [
    'Soseir',
    'Demolishing',
    'Taking a wall down to rebuild it in a better way is constructive demolition.',
    'Remove the top course',
    'Clear the foundation',
    6,
  ],
  [
    'Mechabeh',
    'Extinguishing',
    'Extinguishing means putting out a fire. Here the flame is put out to turn the burning wood into charcoal.',
    'Dampen the fire',
    'Extinguish the embers',
    0,
  ],
  [
    'Mav’ir',
    'Kindling',
    'Starting a fire or feeding an existing flame makes fuel burn. Watch how the flame grows.',
    'Light the kindling',
    'Feed the flame',
    0,
  ],
  [
    'Makeh Bepatish',
    'Finishing work',
    'The Gemara gives the example of a craftsman finishing stone. Here the final hammer blow removes a projecting piece and completes the dressed stone.',
    'Find the unfinished ridge',
    'Give the final hammer blow',
    6,
  ],
  [
    'Hotza’ah',
    'Transferring',
    'Transferring means moving an object between domains. Here a parcel goes from a private home to a public street, even though the parcel itself stays the same.',
    'Lift the parcel at home',
    'Carry it out and set it down',
    0,
  ],
] as const
// Only the first sequence is named Sidura d’Pas by Rav Pappa (Shabbos 74b).
// The remaining map headings describe consecutive sections in the Mishnah.
export const areas = [
  'Sidura d’Pas',
  'Sidura d’Beged',
  'Sidura d’Or',
  'Writing',
  'Building',
  'Fire',
  'Finishing',
  'Hotza’ah',
]
export const areaInfo = [
  'Bread · 1–11',
  'Cloth · 12–24',
  'Hides · 25–31',
  'Letters · 32–33',
  'Structures · 34–35',
  'Flames · 36–37',
  'Final blow · 38',
  'Domains · 39',
]
export const colors = [
  '#edb447',
  '#78bad2',
  '#c88359',
  '#cf9edb',
  '#b8b0a1',
  '#f48247',
  '#9aca76',
  '#e6ce97',
]
const hebrew =
  'זורע חורש קוצר מעמר דש זורה בורר טוחן מרקד לש אופה גוזז מלבן מנפץ צובע טווה מיסך עושה־שני־בתי־נירין אורג פוצע קושר מתיר תופר קורע צד שוחט מפשיט מעבד ממחק משרטט מחתך כותב מוחק בונה סותר מכבה מבעיר מכה־בפטיש מוציא־מרשות־לרשות'.split(
    ' ',
  )
const sources =
  '73b 73b 73b 73b 73b 74a 74a 74b 74a 73a 74b 73a 73a 73a 73a 74b 73a 105a 105a 73a 74b 74b 74b 75a 106b 75a 73a 75b 75b 75b 75b 103a 75b 102b 31b 31b 73a 75b 2a'.split(
    ' ',
  )
export const items = ['Hand', 'Seeds', 'Hoe', 'Wheat', 'Shears', 'Wool', 'Hammer', 'Stone', 'Field book']
export const lessons = rows.map(([name, english, info, first, last, tool], i) => {
  const area = [11, 24, 31, 33, 35, 37, 38, 39].findIndex((end) => i < end)
  // Walk north past bread, turn around for cloth, then cross to the second lane.
  const [x, z, face] =
    i < 11
      ? [-2.8, 7.5 - i * 4, 1]
      : i < 24
        ? [2.8, -32.5 + (i - 11) * 4, -1]
        : i < 31
          ? [11.2, 15.5 - (i - 24) * 4, 1]
          : [16.8, -8.5 + (i - 31) * 4, -1]
  return {
    i,
    name,
    english,
    info,
    steps: [first, last],
    tool,
    area,
    x,
    z,
    face,
    hebrew: hebrew[i].replaceAll('־', ' '),
    daf: sources[i],
  }
})
export type Lesson = (typeof lessons)[number]

// Short observations accompany the object in motion. These are teaching notes,
// distinct from the player's two prompts and from the linked source text.
export const observations = [
  [
    'Follow a golden seed from the bowl into the soil. Planting happens now, before anything sprouts.',
    'Time passes in the model. The green shoots show what the sowing was meant to achieve.',
  ],
  [
    'Follow the tool as it breaks the crust of the soil.',
    'The groove left behind is a furrow. The earth is now better suited to growing a crop.',
  ],
  [
    'Watch the base of each stalk. The cut leaves a short stump rooted in the ground.',
    'Only stubble remains rooted. Gathering the cut stalks is a separate step.',
  ],
  [
    'The loose stalks come together in the field where they grew.',
    'The twine holds the gathered stalks together in a bundle called a sheaf.',
  ],
  [
    'Watch each strike. Golden kernels jump out of the pale husks that held them.',
    'Look at the bare stalks. The kernels are free, but bits of husk are still mixed in.',
  ],
  [
    'The toss lifts the pale husks along with the heavier golden kernels.',
    'The kernels fall back into the bowl. The wind carries the husks onto the green mat.',
  ],
  [
    'Follow the dark stone as the fingers pick it out and leave the grain in place.',
    'Here the unwanted stones are picked out by hand, leaving the grain behind.',
  ],
  [
    'The first pass cracks each kernel into several coarse pieces.',
    'On the return pass, watch the broken pieces become fine flour behind the roller.',
  ],
  [
    'Notice the coarse bran mixed into the flour above the mesh.',
    'The fine flour falls through. The larger pieces of bran stay in the sieve.',
  ],
  [
    'Watch the water collect in the hollow. The flour around the edge is still loose.',
    'Each turn of the spoon draws more flour into the water. The damp clumps stick together.',
  ],
  [
    'The wooden paddle slides a flat piece of pale dough between the hot coals.',
    'The dough swells in the heat. Watch the cuts on top widen as a brown crust forms.',
  ],
  [
    'Follow the shears across the sheep’s back. The clipped wool falls onto the mat.',
    'Watch the last tufts come off the sides. The wool can now be collected and washed.',
  ],
  [
    'Watch the brown specks come off the wool as it soaks.',
    'The water has turned muddy. The lifted wool is clean.',
  ],
  [
    'The fleece is clean but still tangled. Follow the teeth as they draw the curls out to the right.',
    'The comb lifts and draws out the other half. Look for fibers running in the same direction.',
  ],
  [
    'Follow the combed wool into the dye. The lowest fibers turn blue first.',
    'The dye stays in the fibers when the wool comes out.',
  ],
  [
    'Watch the spindle turn. The twist travels up the blue fibers and draws them into one thread.',
    'The thread is already spun. Now it winds around the wooden spindle for storage.',
  ],
  [
    'Follow the spool up and down. Each turn around a peg pulls another length of yarn tight.',
    'This taut set of threads is the warp. It will support the crosswise threads.',
  ],
  [
    'Follow the red loop around the first gold thread. Watch that thread move forward.',
    'The second loop pulls another gold thread forward. The blue dots trace the gap a shuttle can pass through.',
  ],
  [
    'The shuttle carries red yarn through the gap. The upright threads close around it.',
    'On the return trip, each upright thread switches sides. The orange row locks into the red one.',
  ],
  [
    'Follow the loose orange end. Pulling it frees the top row without cutting the upright threads.',
    'Now the red row comes out. The upright threads are ready to weave again.',
  ],
  [
    'Follow the red end as it passes around the blue cord. One crossing is still loose.',
    'The ends cross again and pull tight. The turns now hold each other in place.',
  ],
  [
    'The knot loosens and the ends begin to move freely.',
    'The last crossing comes apart. Each cord is still whole.',
  ],
  [
    'The needle comes up through one edge and down through the other. The gold thread follows.',
    'The second stitch pulls the edges closer. A small knot keeps the thread from slipping back out.',
  ],
  [
    'Watch the thread break along the join as the edges pull apart.',
    'The opening leaves room for two stitches. The purpose of the tear matters.',
  ],
  [
    'The hoofprints show a way out. The moving gate still leaves an opening.',
    'Closing the last opening confines the deer where no further chase is needed.',
  ],
  [
    'The deer is already confined. Watch its chest rise and fall.',
    'Slaughter ends the deer’s life. This is netilas neshama. Its hide is still attached.',
  ],
  [
    'Follow the pale edge of the skin as it lifts. The white spots move with it.',
    'The detached hide can now be treated and preserved.',
  ],
  [
    'The hide is turned over. Watch white salt crystals spread across its inner surface.',
    'The color change stands for time passing as the salt helps preserve the skin.',
  ],
  [
    'Compare the smooth surface behind the scraper with the hairs still ahead.',
    'Watch the hairs pile up in front of the scraper as it clears the last rough patches.',
  ],
  [
    'The ruler slides over until its edge connects the two dark marks.',
    'The guide is visible on the leather before any cut is made.',
  ],
  [
    'This piece of leather has been squared off. The white arrow shows how wide the strip needs to be.',
    'The strip separates along the measured line. Its exact width matters.',
  ],
  [
    'The quill leaves ink in the right-hand space. The strokes form aleph (א).',
    'Beis (ב) goes to the left of aleph. Read the two letters from right to left.',
  ],
  [
    'The eraser clears the left letter. The green corners show where a new letter could go.',
    'The cleared area now has space for two letters.',
  ],
  [
    'The moving stone is gold. Watch it settle into the row on a thin layer of mortar.',
    'Each stone in the middle row bridges a joint below it, holding the rows together.',
  ],
  [
    'Watch the gold stones lift out of the upper rows and return to the side piles.',
    'The dashed outline shows where a replacement wall can go. Clearing this space is the purpose of taking the old wall down.',
  ],
  [
    'Water shrinks the flames. Look for embers still glowing between the logs.',
    'The flame is out. The dark wood represents the charcoal being produced.',
  ],
  [
    'A small flame touches the sticks. Look for a new flame on the wood itself.',
    'The extra log catches. Increasing an existing fire is also kindling.',
  ],
  [
    'Look for daylight under the gold ruler. A bump on the stone tilts one end up.',
    'The bump breaks off. The straightedge now rests flat across the top.',
  ],
  [
    'Akirah means lifting the parcel from its resting place in the private domain.',
    'Follow the parcel through the doorway. Setting it down in the public street is called hanachah.',
  ],
]
