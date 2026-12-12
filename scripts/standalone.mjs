// A portable copy for local play. The normal dist directory remains suitable for HTTP.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync(path, 'utf8')
const source = read('dist/index.html')
let inlined = 0
const html = source
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g, (_, path) => {
    inlined++
    return (
      '<script type="module">' + read('dist' + path).replaceAll('</script', '<\\/script') + '</script>'
    )
  })
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/g, (_, path) => {
    inlined++
    const css = read('dist' + path).replace(/url\((\/assets\/[^)]+)\)/g, (_, font) => {
      const ext = font.split('.').pop()
      return 'url(data:font/' + ext + ';base64,' + readFileSync('dist' + font).toString('base64') + ')'
    })
    return '<style>' + css + '</style>'
  })
if (inlined !== 2) throw Error('Check the Vite asset paths before packaging')
const licenses = ['three', '@fontsource-variable/nunito-sans', '@fontsource/pixelify-sans'].map((pkg) =>
  read('node_modules/' + pkg + '/LICENSE'),
)
writeFileSync('Melachos.html', html + '\n<!--\n' + licenses.join('\n') + '\n-->')
