import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createCozyMaterial, enableCozyUv, ensureCozyUvVarying } from './cozyMaterial'

function resolveIncludes(source: string): string {
  return source.replace(/#include <([\w]+)>/g, (_match, name: string) => {
    const chunk = (THREE.ShaderChunk as unknown as Record<string, string>)[name]
    return chunk ? resolveIncludes(chunk) : ''
  })
}

function declarationCount(source: string): number {
  return (source.match(/varying\s+vec2\s+vUv\s*;/g) ?? []).length
}

describe('CozyMaterial UV shader stability', () => {
  it('enables USE_UV before compilation and invalidates when it is restored', () => {
    const material = createCozyMaterial()
    const defines = material.defines!
    expect(defines.USE_UV).toBe(1)
    const version = material.version
    delete defines.USE_UV
    enableCozyUv(material)
    expect(defines.USE_UV).toBe(1)
    expect(material.version).toBeGreaterThan(version)
    material.dispose()
  })

  it('uses one Three-provided vUv declaration in standard vertex and fragment shaders', () => {
    const material = createCozyMaterial()
    const standard = THREE.ShaderLib.standard
    const shader = {
      uniforms: THREE.UniformsUtils.clone(standard.uniforms),
      vertexShader: standard.vertexShader,
      fragmentShader: standard.fragmentShader,
    } as unknown as Parameters<typeof material.onBeforeCompile>[0]
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer)
    const vertex = resolveIncludes(shader.vertexShader)
    const fragment = resolveIncludes(shader.fragmentShader)

    expect(declarationCount(vertex)).toBe(1)
    expect(declarationCount(fragment)).toBe(1)
    expect(vertex).toContain('vUv = vec3( uv, 1 ).xy')
    expect(vertex).not.toContain('vCozyUv')
    expect(fragment).not.toContain('vCozyUv')
    expect(fragment.indexOf('vec2 cozyUV()')).toBeGreaterThan(fragment.search(/varying\s+vec2\s+vUv\s*;/))
    expect(fragment.indexOf('vec2 cozyUV()')).toBeLessThan(fragment.indexOf('void main()'))
    material.dispose()
  })

  it('adds a fallback varying only when neither a declaration nor the UV chunk exists', () => {
    const source = '#include <common>\nvoid main() {\n#include <begin_vertex>\n}'
    const once = ensureCozyUvVarying(source, 'vertex')
    const twice = ensureCozyUvVarying(once, 'vertex')
    expect(declarationCount(once)).toBe(1)
    expect(twice).toBe(once)

    const chunkSource = '#include <common>\n#include <uv_pars_vertex>'
    expect(ensureCozyUvVarying(chunkSource, 'vertex')).toBe(chunkSource)
    const declaredSource = '#include <common>\nvarying vec2 vUv;'
    expect(ensureCozyUvVarying(declaredSource, 'vertex')).toBe(declaredSource)
  })
})
