import * as THREE from 'three'
import { createCozyMaterial } from '/home/user/rum-3d/src/three/materials/cozyMaterial.ts'

const m = createCozyMaterial()
const shader = {
  uniforms: {},
  vertexShader: THREE.ShaderLib.standard.vertexShader,
  fragmentShader: THREE.ShaderLib.standard.fragmentShader,
}
m.onBeforeCompile(shader)

const v = shader.vertexShader
const f = shader.fragmentShader
console.log('VERT: has begin_vertex include:', v.includes('#include <begin_vertex>'))
console.log('VERT: vCozyWorld decl:', v.includes('varying vec3 vCozyWorld'))
console.log('VERT: vCozyWorld assign:', v.includes('vCozyWorld = (modelMatrix'))
console.log('FRAG: color_fragment count:', (f.match(/#include <color_fragment>/g) || []).length)
console.log('FRAG: roughnessmap count:', (f.match(/#include <roughnessmap_fragment>/g) || []).length)
console.log('FRAG: normal_fragment_maps count:', (f.match(/#include <normal_fragment_maps>/g) || []).length)
console.log('FRAG: cozyUV present:', f.includes('cozyUV'))
console.log('FRAG: leftover includes:', (f.match(/#include <[^>]+>/g) || []).filter(s => ['color_fragment','roughnessmap_fragment','normal_fragment_maps'].some(x => s.includes(x))))
console.log('FRAG: uniform decls:', (f.match(/^uniform [^\n]*/gm) || []).slice(0, 40).join(' | '))
console.log('--- FRAG around color_fragment ---')
const i = f.indexOf('cozyUV()')
console.log(f.slice(Math.max(0, i - 200), i + 400))
console.log('--- VERT around begin_vertex ---')
const j = v.indexOf('vCozyWorld =')
console.log(v.slice(Math.max(0, j - 300), j + 200))
