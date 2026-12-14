import * as T from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'

// Close-up contact shading. Reuse the depth from the beauty pass so even
// thin threads, moving fingers and bent sheets cast local ambient shadows.
export function contactShading(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const size = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
    samples: 4,
  })
  const uniforms = {
    picture: { value: target.texture },
    depth: { value: target.depthTexture },
    extent: { value: size },
    range: { value: new T.Vector2(camera.near, camera.far) },
    focal: { value: 1 },
  }
  const quad = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
      fragmentShader: `
      varying vec2 coord;
      uniform sampler2D picture, depth;
      uniform vec2 extent, range;
      uniform float focal;
      float distanceAt(vec2 p) {
        float z = texture2D(depth, p).r;
        return range.x * range.y / (range.y - z * (range.y - range.x));
      }
      // Opposite horizon angles cancel on flat, slanted surfaces. Fade out
      // distant occluders to avoid halos where a silhouette crosses the floor.
      float horizon(vec2 offset, float z, float radius) {
        float h = z - distanceAt(coord + offset);
        float slope = h * inversesqrt(h*h + radius*radius);
        return slope * (1. - smoothstep(.045, .155, abs(h)));
      }
      void main() {
        float z = distanceAt(coord);
        vec3 color = texture2D(picture, coord).rgb;
        if (z < range.y - .1) {
          float unit = z / focal;
          float shadow = 0.;
          vec2 dir = vec2(1., 0.);
          for (int i = 0; i < 12; ++i) {
            float t = (float(i) + .5) / 12.;
            float pixels = 1.6 + t*t*min(42., .094/unit);
            vec2 delta = dir * pixels / extent;
            float radius = pixels * unit;
            float occ = horizon(delta, z, radius) + horizon(-delta, z, radius);
            shadow += max(0., occ - .09);
            dir = mat2(-.73737,.67549,-.67549,-.73737) * dir;
          }
          color *= exp(-shadow * vec3(.097,.109,.122));
        }
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  return (scene: T.Scene) => {
    renderer.getDrawingBufferSize(size)
    // Bound multisample storage on very high DPI displays.
    const scale = Math.min(1, Math.sqrt(2560000 / (size.x * size.y)))
    size.multiplyScalar(scale).floor()
    target.setSize(size.x, size.y)
    uniforms.focal.value = size.y * 0.5 * camera.projectionMatrix.elements[5]
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    quad.render(renderer)
  }
}
