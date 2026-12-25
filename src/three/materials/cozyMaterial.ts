/**
 * CozyMaterial — a MeshStandardMaterial patched through `onBeforeCompile`.
 *
 * WHY A CUSTOM SHADER?
 * The texture library is intentionally *neutral*: every bitmap is grayscale
 * (mid-gray ≈ no change) and seamless. A standard `map` slot would REPLACE the
 * object's colour with that gray image. Instead we sample the grayscale as a
 * luminance field `L` and composite it with the material's own `diffuseColor`
 * using a selectable blend mode — exactly like a blend layer in Photoshop:
 *
 *      diffuseColor = blend(baseColor, textureLuminance)   // colour survives
 *
 * Because the neutral point of Overlay / Soft Light / Multiply(×2) is L = 0.5,
 * picking e.g. sage green (#6B8E78) + "Oak" keeps the green and only adds the
 * wooden micro-contrast — which is the core acceptance requirement.
 *
 * The same `L` also drives:
 *   • a derivative bump (Mikkelsen surface-gradient bump mapping) → relief;
 *   • a roughness modulation → matte/glossy figure (velvet vs varnished oak).
 *
 * All parameters are plain uniforms, so switching colour/texture/blend mode
 * never recompiles the shader (60 fps friendly).
 */
import * as THREE from 'three'
import type { BlendMode, SurfaceStyle, TextureSettings } from '../../types'
import { getThreeTexture, getWhitePixel } from '../textures/textureCache'

export const BLEND_INDEX: Record<BlendMode, number> = {
  normal: 0,
  multiply: 1,
  overlay: 2,
  softlight: 3,
  luminosity: 4,
}

export const BLEND_LABELS: Record<BlendMode, { label: string; hint: string }> = {
  softlight: { label: 'Soft Light', hint: 'Мягко усиливает рисунок, сохраняя цвет' },
  overlay: { label: 'Overlay', hint: 'Контрастная фактура поверх цвета' },
  multiply: { label: 'Multiply', hint: 'Затемняет рисунком, оттенок сохраняется' },
  luminosity: { label: 'Luminosity', hint: 'Переносит светлоту текстуры на цвет' },
  normal: { label: 'Normal', hint: 'Тон текстуры ложится поверх оттенка' },
}

export interface CozyUniforms {
  uCozyTex: { value: THREE.Texture }
  uCozyHasTex: { value: number }
  uCozyBlend: { value: number }
  uCozyStrength: { value: number }
  uCozyScale: { value: THREE.Vector2 }
  uCozyRot: { value: number }
  uCozyOffset: { value: THREE.Vector2 }
  uCozyBump: { value: number }
  uCozyRough: { value: number }
  /** Artwork (picture / uploaded photo) shown instead of the plain colour. */
  uArtworkTex: { value: THREE.Texture }
  uArtworkHasTex: { value: number }
  uArtworkMix: { value: number }
}

export type CozyMaterial = THREE.MeshStandardMaterial & {
  userData: { cozy: CozyUniforms }
  defines?: Record<string, unknown>
}

/**
 * Three r180 only declares `vUv` when `USE_UV` (or anisotropy) is enabled.
 * CozyMaterial always uses UVs—even for a plain colour—because its artwork and
 * texture chunks refer to them at compile time. Keep the define on the material,
 * rather than adding a second varying with the same name.
 */
const UV_DEFINE = 'USE_UV'
const UV_VARYING = 'varying vec2 vUv;'

function hasUvVarying(source: string): boolean {
  return /varying\s+vec2\s+vUv\s*;/.test(source)
}

/**
 * Add a declaration only for shader sources which do not get one from Three's
 * UV chunk. Checking the include is important: onBeforeCompile runs before
 * Three resolves #include directives, so looking for the expanded declaration
 * alone would incorrectly add a duplicate.
 */
export function ensureCozyUvVarying(source: string, stage: 'vertex' | 'fragment'): string {
  if (hasUvVarying(source) || source.includes(`#include <uv_pars_${stage}>`)) return source
  if (!source.includes('#include <common>')) return `${UV_VARYING}\n${source}`
  return source.replace('#include <common>', `#include <common>\n${UV_VARYING}`)
}

/** Use Three's uv_vertex assignment when it is present; support custom shaders too. */
function ensureCozyUvAssignment(source: string): string {
  if (
    source.includes('#include <uv_vertex>') ||
    /vUv\s*=\s*vec3\s*\(\s*uv/.test(source) ||
    /vUv\s*=\s*uv\s*;/.test(source)
  ) {
    return source
  }
  return source.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUv = uv;')
}

/** Enable the UV program variant and invalidate an already compiled material. */
export function enableCozyUv(material: CozyMaterial): void {
  const defines = material.defines ?? {}
  const current = defines[UV_DEFINE]
  if (current !== undefined && current !== false && current !== 0) return
  // Mutate an existing object as well as assigning it: Three keeps this
  // reference in its program parameters, and callers may hold the same object.
  defines[UV_DEFINE] = 1
  material.defines = defines
  material.needsUpdate = true
}

const VERT_DECL = `
varying vec3 vCozyWorld;
`

const FRAG_DECL = /* glsl */ `
uniform sampler2D uCozyTex;
uniform float uCozyHasTex;
uniform int uCozyBlend;
uniform float uCozyStrength;
uniform vec2 uCozyScale;
uniform float uCozyRot;
uniform vec2 uCozyOffset;
uniform float uCozyBump;
uniform float uCozyRough;
uniform sampler2D uArtworkTex;
uniform float uArtworkHasTex;
uniform float uArtworkMix;
varying vec3 vCozyWorld;

// Blending happens in gamma space so it matches the swatches drawn in the UI.
vec3 cozyToGamma(vec3 c) { return pow(max(c, vec3(0.0001)), vec3(0.454545)); }
vec3 cozyToLinear(vec3 c) { return pow(max(c, vec3(0.0001)), vec3(2.2)); }
float cozyLuma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`

// This function is injected at global scope immediately before main(), after
// Three's UV pars chunk. A function body cannot reference vUv before its
// varying declaration, and GLSL does not allow nested function definitions.
const COZY_UV_CHUNK = /* glsl */ `
// Tiling is applied in the shader: rotate → repeat → offset, around UV centre.
vec2 cozyUV() {
  vec2 uv = vUv - 0.5;
  float c = cos(uCozyRot);
  float s = sin(uCozyRot);
  uv = mat2(c, -s, s, c) * uv;
  uv *= uCozyScale;
  uv += uCozyOffset + 0.5;
  return uv;
}
`

const BLEND_CHUNK = /* glsl */ `
if (uCozyHasTex > 0.5) {
  float L = texture2D(uCozyTex, cozyUV()).r;
  vec3 base = cozyToGamma(diffuseColor.rgb);
  float s = clamp(uCozyStrength, 0.0, 1.0);
  vec3 res = base;

  if (uCozyBlend == 0) {
    // Normal — textured tone over the base, still tinted by the base colour so
    // the object never becomes flat gray ("color survives" rule).
    res = mix(base, vec3(L) * (0.14 + 0.86 * base * 2.0), s);
  } else if (uCozyBlend == 1) {
    // Multiply — 0.5 gray is the identity, so the hue is untouched.
    res = base * mix(1.0, clamp(L * 2.0, 0.0, 2.0), s);
  } else if (uCozyBlend == 2) {
    // Overlay — 0.5 gray is the identity as well.
    vec3 lo = 2.0 * base * L;
    vec3 hi = 1.0 - 2.0 * (1.0 - base) * (1.0 - L);
    vec3 o = mix(lo, hi, step(vec3(0.5), base));
    res = mix(base, o, s);
  } else if (uCozyBlend == 3) {
    // Soft Light (W3C formula), neutral at L = 0.5.
    vec3 d = mix(((16.0 * base - 12.0) * base + 4.0) * base, sqrt(max(base, vec3(0.0))), step(vec3(0.25), base));
    vec3 lo = base - (1.0 - 2.0 * L) * base * (1.0 - base);
    vec3 hi = base + (2.0 * L - 1.0) * (d - base);
    vec3 o = mix(lo, hi, step(0.5, L));
    res = mix(base, o, s);
  } else {
    // Luminosity — keep the colour, retarget its relative lightness to L.
    float luma = max(cozyLuma(base), 0.001);
    vec3 o = clamp(base * (L / luma), 0.0, 1.0);
    res = mix(base, o, s);
  }

  diffuseColor.rgb = cozyToLinear(clamp(res, 0.0, 1.0));
}
`

/**
 * Artwork mode: replaces the surface with a picture (procedural design or a
 * user photo). `uArtworkMix` lets the frame colour tint the image slightly.
 */
const ARTWORK_CHUNK = /* glsl */ `
if (uArtworkHasTex > 0.5) {
  vec2 auv = vUv;
  auv.x = auv.x * 2.0 - 1.0;
  auv.y = auv.y * 2.0 - 1.0;
  // Rounded-rectangle canvas so the picture never bleeds into the frame corners.
  vec2 halfSize = vec2(0.94, 0.94);
  vec2 d = abs(auv) - halfSize + vec2(0.05);
  float outside = length(max(d, vec2(0.0))) - 0.05;
  vec3 art = texture2D(uArtworkTex, vUv).rgb;
  vec3 tint = cozyToGamma(diffuseColor.rgb);
  vec3 tinted = art * mix(vec3(1.0), tint * 1.35, 0.22);
  diffuseColor.rgb = cozyToLinear(mix(cozyToGamma(diffuseColor.rgb), tinted, clamp(uArtworkMix, 0.0, 1.0)));
  if (outside > 0.0) {
    diffuseColor.rgb *= 0.86;
  }
}
`

const BUMP_CHUNK = /* glsl */ `
if (uCozyHasTex > 0.5 && uCozyBump > 0.0) {
  // Height-field gradient bump mapping (no tangent space needed):
  // the texture luminance is the height map, screen-space derivatives of the
  // world position give the surface basis, and the gradient tilts the normal.
  float h = texture2D(uCozyTex, cozyUV()).r;
  vec3 dpdx = dFdx(vCozyWorld);
  vec3 dpdy = dFdy(vCozyWorld);
  float dhdx = dFdx(h);
  float dhdy = dFdy(h);
  vec3 r1 = cross(dpdy, normal);
  vec3 r2 = cross(normal, dpdx);
  float det = dot(dpdx, r1);
  vec3 grad = sign(det) * (dhdx * r1 + dhdy * r2);
  normal = normalize(abs(det) * normal - uCozyBump * grad);
}
`

const ROUGH_CHUNK = /* glsl */ `
if (uCozyHasTex > 0.5 && uCozyRough > 0.0) {
  float r = texture2D(uCozyTex, cozyUV()).r;
  roughnessFactor = clamp(roughnessFactor + (r - 0.5) * uCozyRough, 0.04, 1.0);
}
`

let programKeyCounter = 0

export function createCozyMaterial(): CozyMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.65,
    metalness: 0,
    vertexColors: false,
  }) as CozyMaterial

  // This must be set before the first program is requested. enableCozyUv also
  // invalidates the material if a caller removed the define after compilation.
  enableCozyUv(material)

  const uniforms: CozyUniforms = {
    uCozyTex: { value: getWhitePixel() },
    uCozyHasTex: { value: 0 },
    uCozyBlend: { value: BLEND_INDEX.softlight },
    uCozyStrength: { value: 1 },
    uCozyScale: { value: new THREE.Vector2(2, 2) },
    uCozyRot: { value: 0 },
    uCozyOffset: { value: new THREE.Vector2(0, 0) },
    uCozyBump: { value: 0 },
    uCozyRough: { value: 0 },
    uArtworkTex: { value: getWhitePixel() },
    uArtworkHasTex: { value: 0 },
    uArtworkMix: { value: 0 },
  }
  material.userData.cozy = uniforms
  material.userData.programKey = `cozy-v2-${programKeyCounter++}`

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)

    let vertexShader = ensureCozyUvVarying(shader.vertexShader, 'vertex')
    vertexShader = vertexShader.replace('#include <common>', `#include <common>\n${VERT_DECL}`)
    vertexShader = ensureCozyUvAssignment(vertexShader)
    shader.vertexShader = vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>\n vCozyWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
    )

    let fragmentShader = ensureCozyUvVarying(shader.fragmentShader, 'fragment')
    shader.fragmentShader = fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAG_DECL}`)
      .replace(/void\s+main\s*\(\s*\)/, `${COZY_UV_CHUNK}\nvoid main()`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${BLEND_CHUNK}\n${ARTWORK_CHUNK}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${ROUGH_CHUNK}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${BUMP_CHUNK}`)
  }

  // Identical shader source and defines for every instance → one compiled program.
  material.customProgramCacheKey = () => 'cozy-standard-v2'

  return material
}

function setTextureUniforms(uniforms: CozyUniforms, texture: TextureSettings) {
  const tex = getThreeTexture(texture.id)
  uniforms.uCozyTex.value = tex ?? getWhitePixel()
  uniforms.uCozyHasTex.value = tex ? 1 : 0
  uniforms.uCozyBlend.value = BLEND_INDEX[texture.blend] ?? BLEND_INDEX.softlight
  uniforms.uCozyStrength.value = texture.strength
  uniforms.uCozyScale.value.set(Math.max(0.05, texture.scaleX), Math.max(0.05, texture.scaleY))
  uniforms.uCozyRot.value = (texture.rotation * Math.PI) / 180
  uniforms.uCozyOffset.value.set(texture.offsetX, texture.offsetY)
  uniforms.uCozyBump.value = texture.bump * 0.9
  uniforms.uCozyRough.value = texture.roughness
}

/**
 * Show a picture on a part instead of its plain colour. Pass `null` to clear.
 * The texture should already be sRGB-decoded (see textureCache).
 */
export function setArtwork(
  material: CozyMaterial,
  texture: THREE.Texture | null,
  mixValue = 1,
) {
  enableCozyUv(material)
  const uniforms = material.userData.cozy
  uniforms.uArtworkTex.value = texture ?? getWhitePixel()
  uniforms.uArtworkHasTex.value = texture ? 1 : 0
  uniforms.uArtworkMix.value = texture ? mixValue : 0
}

/** Push a full surface style (color + roughness + texture) into a material. */
export function applySurfaceStyle(material: CozyMaterial, style: SurfaceStyle) {
  enableCozyUv(material)
  material.color.set(style.color)
  material.roughness = style.roughness
  material.metalness = style.metalness
  setTextureUniforms(material.userData.cozy, style.texture)
}

/** Colour the frame of a picture part without touching its artwork. */
export function applyFrameColor(material: CozyMaterial, color: string) {
  enableCozyUv(material)
  material.color.set(color)
}

/**
 * Tint variant used for procedural variety (individual books, pillows…) —
 * keeps the part colour but nudges it per item.
 */
export function applySurfaceStyleWithTint(material: CozyMaterial, style: SurfaceStyle, tint: THREE.Color) {
  applySurfaceStyle(material, style)
  material.color.multiply(tint)
}
