// The first caption directs attention. The last names the change visible in the model.
const guide = [
  [
    'Find the bowl of wheat seeds beside the bare soil.',
    'The seeds were planted before the shoots appeared. Growth takes time.',
  ],
  [
    'Look at the flat strip of packed earth.',
    'The tool has loosened the soil and left a groove for seeds.',
  ],
  [
    'Look where the stalks meet the soil.',
    'The cut wheat is no longer attached to the ground that fed it.',
  ],
  [
    'Find the cut stalks scattered across the field.',
    'The scattered stalks now form one bundle in the field.',
  ],
  [
    'Look for the kernels still attached to the heads of wheat.',
    'Threshing freed the kernels from the wheat. Bits of husk, called chaff, are still mixed in.',
  ],
  [
    'Watch the light husks and the heavier kernels as they fall.',
    'Wind carried the lighter husks away from the grain.',
  ],
  [
    'Can you spot the stones among the kernels?',
    'Picking pieces out by hand has separated the stones from the grain.',
  ],
  [
    'Look closely at the whole kernels in front of the stone roller.',
    'The same grain is now a fine powder. Sifting it by size is a separate step.',
  ],
  [
    'Find the large brown flakes mixed in with the white flour.',
    'The mesh separated the fine flour from the larger flakes of bran.',
  ],
  [
    'Notice how loose the dry flour is.',
    'Water and mixing have turned the flour into a single lump of dough.',
  ],
  [
    'Look at the soft dough before it goes into the oven.',
    'Heat has turned the dough into bread. Cooking food is part of this category too.',
  ],
  [
    'Watch the thick coat of wool on the sheep’s back and sides.',
    'The wool is separate from the living sheep.',
  ],
  [
    'Find the brown flecks on the wool. The water below it is still clear.',
    'Washing removed the dirt and revealed the pale wool underneath.',
  ],
  [
    'This is the fluffy wool from the wash. Look for the curls tangled together.',
    'The wool is still fluffy, but the fibers now lie alongside each other. It’s ready for dyeing.',
  ],
  [
    'Here’s the same combed wool above a bath of blue dye.',
    'The wool stays blue when lifted out of the dye.',
  ],
  [
    'Follow the separate strands of blue wool toward the wooden spindle.',
    'Twisting made one thread from many fibers. Winding simply stores that thread.',
  ],
  [
    'Find the upper and lower bars of the empty loom.',
    'The tight upright threads form the warp. There are no crosswise rows yet.',
  ],
  [
    'Watch two of the upright threads near the center of the loom.',
    'Each red loop pulls one thread forward, opening a gap for a crosswise thread.',
  ],
  [
    'Find the upright threads above the blue cloth. The shuttle carries a new thread across them.',
    'Two new rows lock around the upright threads. The cloth has grown.',
  ],
  [
    'Find the orange row above the red one. Both need to come out to correct the weave.',
    'Removing those rows lets the weaver redo a mistake.',
  ],
  [
    'Find the white band on the red cord. Follow it across and back.',
    'The knot holds the two cords together.',
  ],
  ['Find the two turns in the middle of the knot.', 'Both cords are free. Neither was cut.'],
  [
    'Find the gap between the two edges of fabric.',
    'The stitches hold the edges together. The secured ends keep them from slipping out.',
  ],
  ['Find the join that needs repair.', 'The opening makes room to sew a new seam.'],
  [
    'Look for the gap where the deer could escape.',
    'The closed pen is small enough to catch the deer without another chase.',
  ],
  [
    'The deer is already trapped. Watch how its movement changes.',
    'The worker slaughtered the deer. Its hide is still attached. Removing it is a separate melacha.',
  ],
  ['Look at the outer skin, called the hide.', 'The hide is now separate from the body.'],
  [
    'The fresh hide would spoil without treatment.',
    'The treatment preserves the hide so it can be used.',
  ],
  [
    'Look for rough patches on the hide.',
    'Scraping removed the roughness and left a smooth surface.',
  ],
  [
    'Watch the straight edge against the unmarked leather.',
    'The line is a guide. The leather is still in one piece.',
  ],
  ['Notice where the measured strip will end.', 'The strip has been cut to the required width.'],
  ['Watch the blank surface from right to left.', 'The two letters read aleph, beis.'],
  ['Look at the space occupied by the letters.', 'Erasing has made space for new writing.'],
  ['Watch how each stone fits against the next one.', 'The stones now form a lasting wall.'],
  [
    'Look at the wall that needs to be rebuilt.',
    'Taking the old wall down has cleared the site for rebuilding.',
  ],
  [
    'Compare the flame with the wood underneath.',
    'The flame is out. The blackened wood represents charcoal.',
  ],
  ['Look for the dry sticks that will catch fire.', 'Adding fuel has increased the flame.'],
  [
    'Look for the ridge on the nearly finished stone.',
    'Removing the last ridge has made the stone ready to use.',
  ],
  [
    'The parcel starts inside a private home. The gold strip marks the boundary with a public street.',
    'The parcel was lifted at home, carried across the boundary and set down in the street.',
  ],
]
export const before = guide.map((pair) => pair[0])
export const results = guide.map((pair) => pair[1])
