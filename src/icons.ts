const palette: Record<string, string> = {
  k: '#261b22',
  w: '#fff9df',
  c: '#fbd396',
  g: '#ffc536',
  y: '#fff583',
  o: '#d88322',
  b: '#8d4925',
  d: '#542d2a',
  s: '#bdcfda',
  a: '#788593',
  t: '#424c5e',
  r: '#db4731',
  l: '#a1df35',
  v: '#4f9e2d',
  m: '#285432',
  u: '#418fd0',
  p: '#8fefff',
  n: '#244571',
  f: '#e79156',
}
const art = [
  `
      kk kk
   kk kckcckk
  kcckkwkc kck
  kwckcwkc kck
  kwckcckc kck
  kcckccccc ckk
kkkccccccccccck
kfkkccwccccccck
kcfkcccccccccfk
 kccfccccccccfk
 kcfccccccccfbk
  kffccccccffk
   kbffffffbk
   kppppppppk
   kuuuuuuuuk
`
    .replaceAll('c k', 'cck')
    .replace('c c', 'ccc'),
  `
           mmmm
         mmlllm
        mlllvvm
  mmmm  mvlvmm
  mlllmm mvmm
   mvllmmvm
    mmvvmm
      mmmm kkk
   kk  mm kygk
  kygk mm kogk
  kogk   kkbb
   kb kkkk
      kygk
      kok
`,
  `
   kkkk
  kwwsskk
   kkssask
     kssask
      kssaskk
     kgbkaask
    kgbk kttk
   kgbk   ktk
  kgbk     kk
 kgbk
kgbk
kbk
 k
`,
  `
          kk
     kk  kygk
     kgk kggk
 kk  kykkgok kk
 kyk kggkgk kygk
 kgok kogkkkggk
  kggkkgkkygok
   kkokgkgokk
 kk  kgkokkk
 kykkkgkkygk
  kggkgkgok
   kkokkkk
   kgk
  kgk
  kk
`,
  `
  kk        kk
  kwk      kwk
  kssk    kssk
   ksak  ksak
    kwakkwak
     kssssak
     kaskak
    kkagaskk
  kkrrktkrrkk
 krrokrkrkorrk
 krkkkrkrkkkrk
 krkkkrkrkkkrk
  krrrk krrrk
   kkk   kkk
`,
  `
     kkkkk
   kkwwwwwkk
  kwwwwwwwwwk
 kwwwsswwwwsk
kwwsswwwwssssk
kwswwwwsswwwsk
kwwwwsswwwwsak
kwwsswwwwsssak
kwswwwwsswssak
 kswwsswsssak
  kssssssaak
   kkaaaakk
     kkkk
`,
  `
       kkk
      kwwsk
     kwssask
    kwssasssk
    kssaaasssk
     kaaakaassk
     kgokktaakk
    kgok  kkk
   kgok
  kgok
 kgok
kgok
kok
 k
`,
  `
      kk
    kksskk
  kksswwsskk
kkwwsssasssskk
kakksssssskkak
ksaskksskkattk
kssaaakkttttak
kaasasktaatttk
ksaaaakttttatk
kkaasakttaatkk
  kkaaktttkk
    kktakk
      kk
`,
  `
    kkk   kkk
  kkyyckkkcyykk
 kwwwwcckwwwwwck
dkwswwwckwwsswck
dkwwwswckwswwwck
dkwswwwckwwwswck
dkwwwswckwswwwck
dkwwwwwckwwwwwck
dkcccccokcccccok
dkkkkkkogkkkkkkd
ddddddkggkdddddd
      krrk
      krk
`,
  `
   kkk    kkk
  kwwckkkkgggk
  kwcgwwwglvck
  kcgllwwvlvck
 kwwgvlwpllvgk
 kwcgvvwpplvck
 kwcgwppwwllck
 kwwgppwrwwvgk
kwcgpwwrrrwvgk
kwgpwwwkrwwwgk
kwgcwwwwgwwcgk
kkgckkkkgcccgk
  kk    kkkkk
`,
  `
      www
   ww www ww
  wwwwwwwwwww
   wwwwwwwww
   www   www
 wwwww   wwwww
 wwwww   wwwww
   www   www
   wwwwwwwww
  wwwwwwwwwww
   ww www ww
      www
`,
]
export function icon(id: number) {
  const rows = art[id].trimEnd().slice(1).split('\n')
  const width = Math.max(...rows.map((r) => r.length))
  const c = document.createElement('canvas')
  c.width = c.height = 16
  const ctx = c.getContext('2d')!
  rows.forEach((row, y) =>
    [...row].forEach((p, x) => {
      if (!palette[p]) return
      ctx.fillStyle = palette[p]
      ctx.fillRect(x + Math.floor((16 - width) / 2), y + Math.floor((16 - rows.length) / 2), 1, 1)
    }),
  )
  return c.toDataURL()
}
export const icons = art.map((_, i) => icon(i))
export const img = (i: number) => '<img draggable="false" alt="" src="' + icons[i] + '">'
