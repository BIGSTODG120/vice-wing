// Converts the supplied gameplay/menu captures into repo screenshots.
import sharp from 'sharp'
import { mkdirSync, statSync } from 'node:fs'

const SRC = '.cloud-attachments'
const OUT = 'media/screens'

const map = [
  ['0d252b65470d4c4e26529062b8698486b8e6999c2101fdb7ea1b9ca308be5085.webp', '01-ocean-drive-air-strike'],
  ['8187b027bb19814fc1d73e6d85ecd8b632b3af0611abae2e81ff361a12a71203.webp', '02-title-screen'],
  ['6c4a6cfd4a1b90a441833f492ebb7b42ec5adc9bc4a8b49cc352db9283a262ab.webp', '03-black-market-birds'],
  ['6cfd5a67f6469be30496285686a449186bc0030848cdf92c313205836eee742a.webp', '04-chop-shop-fresh'],
  ['2dcb9cb92b8185593a06dc65c3f60cf01de4c43d11f2bebf4e40c4249d0662ad.webp', '05-chop-shop-upgraded'],
  ['06c5c65d706e051f6cb88334c48c83fa6672085b4e25730ad55395d1f4f04230.webp', '06-black-market-posse'],
]

mkdirSync(OUT, { recursive: true })

for (const [src, name] of map) {
  const input = `${SRC}/${src}`
  const meta = await sharp(input).metadata()
  const png = `${OUT}/${name}.png`
  await sharp(input).png({ compressionLevel: 9 }).toFile(png)
  const kb = (statSync(png).size / 1024).toFixed(0)
  console.log(`${name.padEnd(30)} ${meta.width}x${meta.height}  ${kb} KB`)
}
