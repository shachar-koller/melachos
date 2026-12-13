// The order follows the familiar list with mesarteit counted separately.
const rows = [
  [
    'Zoreia',
    'Planting',
    'Sowing gives a seed a place to grow. The Gemara groups planting a tree and sowing grain under the same av melacha.',
    'Sow the seeds',
    'Cover the seeds',
    1,
  ],
  [
    'Choresh',
    'Plowing',
    'Why does sowing come first in the Mishnah? The Gemara describes a practice in Eretz Yisrael of plowing after sowing. Making a furrow improves the soil for growth.',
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
    'Threshing frees kernels from the stalks and husks they grew in. Bits of chaff still mix with the grain.',
    'Thresh the stalks',
    'Free the kernels',
    3,
  ],
  [
    'Zoreh',
    'Winnowing',
    'Moving air carries light chaff away. The heavy kernels fall back onto the table.',
    'Toss the grain',
    'Let the wind carry off the chaff',
    3,
  ],
  [
    'Boreir',
    'Selecting',
    'Here the hand removes unwanted stones from grain. Compare how the wind separates in Zoreh and a sieve separates in Merakeid. Shabbos 74a discusses selection for immediate use.',
    'Pick out a stone',
    'Remove the remaining stones',
    0,
  ],
  [
    'Tochein',
    'Grinding',
    'A mill crushes grain into smaller particles. The fine powder it produces is flour.',
    'Turn the millstone',
    'Grind into flour',
    0,
  ],
  [
    'Merakeid',
    'Sifting',
    'A sieve sorts particles by size. Fine flour passes through its mesh while coarse bran stays above.',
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
    'The Mishkan workers cooked dye ingredients. Why list baking? Rav Pappa explains that the Mishnah follows the order of making bread, Sidura d’Pas.',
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
    'Separate the clumps',
    'Comb the fibers',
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
    'Twisting loose fibers together makes a thread long and strong enough to weave.',
    'Twist the fibers',
    'Wind the thread',
    5,
  ],
  [
    'Meisach',
    'Warping',
    'The lengthwise threads on a loom are called the warp. They must be stretched tight before weaving.',
    'Stretch the first threads',
    'Complete the warp',
    5,
  ],
  [
    'Oseh Batei Nirin',
    'Making heddles',
    'Heddles are loops that lift selected warp threads. They open a path for the crosswise thread.',
    'Make a loop',
    'Form a second loop',
    5,
  ],
  [
    'Oreig',
    'Weaving',
    'The crosswise thread passes over and under the warp. Repeating this pattern makes cloth.',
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
    'The Gemara describes those who caught the chilazon tying and untying nets. Here a lasting knot joins two cords.',
    'Cross the cords',
    'Tie a lasting knot',
    0,
  ],
  [
    'Matir',
    'Untying',
    'The catchers of the chilazon also untied knots. Here undoing the lasting knot lets the two cords come apart.',
    'Loosen the knot',
    'Separate the cords',
    0,
  ],
  [
    'Tofeir',
    'Sewing',
    'The Mishnah specifies two stitches. The Gemara asks how they hold in place and explains that the ends are tied so the stitches last.',
    'Make one stitch',
    'Add the second stitch and secure it',
    5,
  ],
  [
    'Koreia',
    'Tearing',
    'The Mishnah describes tearing in order to sew two stitches. The Gemara gives the example of a damaged curtain being opened for repair.',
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
    'The Mishnah describes slaughtering the captured deer. Shmuel identifies netilas neshama, taking life. Rav also counts Tzoveia where the red color is desired. Removing the hide is a separate melacha, Mafshit.',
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
    'Salt helps preserve a hide. The Gemara counts salting and tanning as one av melacha and includes Mesarteit, ruling lines, in the count of 39.',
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
    'The Mishnah specifies two letters. Rabbi Yose describes marks on the boards of the Mishkan that identified which boards belonged together.',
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
    'Putting out a flame stops combustion. One historical example was extinguishing a burning log to make charcoal.',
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
    'Follow one parcel through three parts of Hotza’ah. It is lifted in a reshus hayachid, carried into a reshus harabim, and set down there. The model assumes the street qualifies as a public domain.',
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
  const [x, z, face] =
    i < 9
      ? [-2.8, 7.5 - i * 5, 1]
      : i < 11
        ? [2.85, -32.5 + (i - 9) * 5, -1]
        : i < 18
          ? [2.9, 6.5 - (i - 11) * 5, -1]
          : i < 24
            ? [19, -17.5 + (i - 18) * 5, 1]
            : i < 31
              ? [-19, 7.5 - (i - 24) * 5, -1]
              : [i % 2 ? -2.8 : 2.8, 19 + Math.floor((i - 31) / 2) * 5, i % 2 ? 1 : -1]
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
    'The seed enters the earth. Sowing is the melacha even before a shoot appears.',
    'Time passes in the model. The green shoots show what the sowing was meant to achieve.',
  ],
  [
    'Follow the tool as it breaks the crust of the soil.',
    'The groove left behind is a furrow. The earth is now better suited to growing a crop.',
  ],
  [
    'The stalks are detached from their source of growth.',
    'Only stubble remains rooted. Gathering the cut stalks is a separate step.',
  ],
  [
    'The loose stalks come together in the field where they grew.',
    'A single sheaf now holds the gathered harvest.',
  ],
  [
    'The kernels start out enclosed in the ears of grain.',
    'Threshing releases the kernels. Separating them from loose chaff comes next.',
  ],
  [
    'The grain and husks rise together into the air.',
    'The breeze carries light husks away while the denser kernels fall back.',
  ],
  [
    'The stones and kernels lie together in one mixture.',
    'Here the unwanted stones are picked out by hand, leaving the grain behind.',
  ],
  [
    'The rotating stone crushes whole kernels.',
    'Look beside the millstone for the fine flour that has collected.',
  ],
  [
    'Notice the coarse bran mixed into the flour above the mesh.',
    'The fine flour falls through. The larger pieces of bran stay in the sieve.',
  ],
  ['Water moistens the dry flour.', 'Mixing binds separate particles into one mass of dough.'],
  [
    'Heat begins to change the soft dough.',
    'The loaf holds its shape. The Mishkan parallel is cooking dye ingredients.',
  ],
  [
    'Watch the fleece separate from the living sheep.',
    'The newly shorn wool still needs to be cleaned and combed.',
  ],
  ['The dirty fibers soak in the water.', 'The dirt washes out of the wool. The blue dye comes later.'],
  ['The comb draws the tangled fibers apart.', 'The straightened fibers now lie alongside one another.'],
  [
    'The white wool goes into a bath of blue dye.',
    'The dye stays in the fibers when the wool comes out.',
  ],
  [
    'The fibers twist together to make thread.',
    'The thread winds around the spindle as one continuous strand.',
  ],
  [
    'The first lengthwise threads stretch between the loom beams.',
    'This taut set of threads is the warp. It will support the crosswise threads.',
  ],
  [
    'The first loop holds a warp thread.',
    'The Mishnah counts two heddles. They let the weaver lift selected threads.',
  ],
  [
    'The shuttle takes a thread across the warp, alternating over and under.',
    'The return pass reverses the pattern. Look for two new rows.',
  ],
  [
    'A thread comes free from the flawed weave.',
    'Two rows have been undone so the weaver can correct the fabric.',
  ],
  ['The two cords cross as the knot begins.', 'The lasting knot joins the two cords.'],
  [
    'The knot loosens and the ends begin to move freely.',
    'The cords are separate again. The net can now be adjusted.',
  ],
  ['The first stitch crosses the seam.', 'Two stitches are now secured against unraveling.'],
  [
    'Opening the damaged section makes a repair possible.',
    'The opening leaves room for two stitches. The purpose of the tear matters.',
  ],
  [
    'The opening is still wide enough for the deer to escape.',
    'Closing the last opening confines the deer where no further chase is needed.',
  ],
  [
    'The deer is confined and still alive. Capturing it was Tzad.',
    'Slaughter ends the deer’s life. This is netilas neshama. Its hide is still attached.',
  ],
  [
    'The edge of the hide lifts away from the body.',
    'The detached hide can now be treated and preserved.',
  ],
  [
    'Salt covers the raw hide to preserve it.',
    'The treated hide illustrates why the Gemara counts salting and tanning together.',
  ],
  [
    'The first pass clears hair from part of the hide.',
    'The remaining rough spots are gone, leaving a smooth surface.',
  ],
  [
    'The straightedge sets the position of the line.',
    'The guide is visible on the leather before any cut is made.',
  ],
  [
    'The line sets the width of the finished piece.',
    'The strip separates along the measured line. Its exact width matters.',
  ],
  [
    'The first letter, aleph, appears on the right.',
    'Beis completes the pair. The Mishnah specifies writing two letters.',
  ],
  [
    'One letter disappears to make room for new writing.',
    'The cleared area now has space for two letters.',
  ],
  ['The first course establishes a fixed foundation.', 'The fitted courses form a permanent wall.'],
  [
    'The top courses come down as part of the rebuilding plan.',
    'The old wall has been removed so the site can be rebuilt.',
  ],
  [
    'The flame diminishes as the fire is put out.',
    'The flame is out. The dark wood represents the charcoal being produced.',
  ],
  ['A new flame appears among the logs.', 'More fuel increases the existing fire.'],
  [
    'Look for the rough projection on the top edge.',
    'The last blow finishes the stone and makes it ready for use.',
  ],
  [
    'Akirah means lifting the parcel from its resting place in the private domain.',
    'The parcel crosses the boundary. Hanachah means setting it down in the public domain.',
  ],
]
