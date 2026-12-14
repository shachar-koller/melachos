import * as T from 'three'
import { Model, noise } from './model'
import { forms } from './sculpt'
import { characterIds, characters, type Character } from './wardrobe'

// Subtle pores catch the moving light. Filter the grain down on small screens.
function skin() {
  const size = 256
  const data = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const value = 255 - 24 * noise(i) ** 3
    data.set([value, value, value, 255], 4 * i)
  }
  const map = new T.DataTexture(data, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.61,
    map,
    bumpMap: map,
    bumpScale: 0.0014,
  })
}

export function hands(parent: T.Group) {
  const nails = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 })
  parent.add(new T.Mesh(forms.firstHand, skin()), new T.Mesh(forms.firstNails, nails))

  const sleeves = characterIds.map((id) => {
    const group = new T.Group()
    const arm = new Model()
    const cloth = characters[id].cloth
    if (id === 'dati') {
      arm.rod(0, 0, 0.36, 0, 0, 0.64, 0.27, cloth, 'cloth', 'sleeve')
    } else {
      const villager = id === 'villager'
      arm.shape('firstSleeve', 0, 0, 0, 1, 1, 1, cloth, 'cloth')
      arm.shape('firstCuff', 0, 0, 0, 1, 1, 1, villager ? '#193b54' : '#fff9e9', 'cloth')
      if (villager) {
        for (const z of [-0.003, 0.02])
          arm.shape('hoop', 0, 0, z, 0.165, 0.125, 0.126, '#e6ae54', 'brass')
      } else {
        for (const z of [0.052, 0.083, 0.114])
          arm.shape(
            'hornButton',
            -0.02,
            0.074 + 0.04 * z,
            z,
            0.023,
            0.023,
            0.017,
            '#504958',
            'eye',
            0,
            -1.87,
            -1.41,
          )
      }
    }
    arm.bake(group, false)
    parent.add(group)
    return { id, group }
  })
  return (character: Character) => {
    for (const { id, group } of sleeves) group.visible = character === id
  }
}
