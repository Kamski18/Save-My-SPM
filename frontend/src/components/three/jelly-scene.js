import {
  BackSide,
  Color,
  IcosahedronGeometry,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Timer,
  WebGLRenderer,
} from 'three'

// A jelly bubble that fills with highlighter ink as the day's plan gets done.
// Drawn like the rest of the site: flat toon light, an ink outline, a shine.
// Loaded on its own so the three.js code only comes down on the dashboard.

const SHAPE = /* glsl */ `
  uniform float uTime;
  uniform float uWobble;
  vec3 jelly(vec3 p) {
    float wave =
      sin(p.y * 4.0 + uTime * 2.1) * 0.5 +
      sin(p.x * 5.0 - uTime * 1.7) * 0.3 +
      sin(p.z * 6.0 + uTime * 2.6) * 0.2;
    return p * (1.0 + wave * (0.018 + uWobble * 0.09));
  }
`

const vertexShader = /* glsl */ `
  ${SHAPE}
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(jelly(position), 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFill;
  uniform float uSlosh;
  uniform vec3 uInk;
  uniform vec3 uLiquid;
  uniform vec3 uEmpty;
  uniform float uShine;
  varying vec3 vPos;
  varying vec3 vNormal;

  float hash(float n) { return fract(sin(n) * 43758.5453); }

  void main() {
    vec3 n = normalize(vNormal);
    float light = dot(n, normalize(vec3(-0.5, 0.8, 0.6)));
    float band = light > 0.35 ? 1.0 : light > -0.25 ? 0.9 : 0.78;

    float level = mix(-1.05, 1.05, uFill);
    float surface = level
      + sin(vPos.x * 5.0 + uTime * 2.4) * (0.035 + uSlosh * 0.12)
      + sin(vPos.z * 4.0 - uTime * 1.9) * 0.02;
    float inside = smoothstep(surface + 0.015, surface - 0.015, vPos.y);

    vec3 color = mix(uEmpty, uLiquid, inside);
    // A darker line where the ink meets the air.
    color = mix(color, uInk, (1.0 - smoothstep(0.0, 0.035, abs(vPos.y - surface))) * 0.55 * step(0.01, uFill));

    // Bubbles rising through the ink.
    for (int i = 0; i < 6; i++) {
      float f = float(i);
      float x = hash(f * 3.1) * 1.3 - 0.65;
      float speed = 0.12 + hash(f * 7.7) * 0.18;
      float y = -1.0 + fract(uTime * speed + hash(f)) * (level + 1.0);
      float d = length(vec2(vPos.x - x, vPos.y - y));
      float ring = smoothstep(0.075, 0.06, d) - smoothstep(0.045, 0.03, d);
      color = mix(color, vec3(1.0), ring * inside * 0.85);
    }

    color *= band;
    // A small soft shine near the edge, like a bubble. Fainter in the dark, where
    // white would read as a hole in the ball.
    float shine = smoothstep(0.955, 0.995, dot(n, normalize(vec3(-0.6, 0.62, 0.5))));
    color = mix(color, vec3(1.0), shine * uShine);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

const outlineShader = /* glsl */ `
  uniform vec3 uInk;
  void main() {
    gl_FragColor = vec4(uInk, 1.0);
    #include <colorspace_fragment>
  }
`

// The ball's own colours for each theme.
const LOOKS = {
  light: { ink: '#2B3A55', empty: '#FFFEF7', shine: 0.9 },
  dark: { ink: '#E8ECF4', empty: '#1C2636', shine: 0.38 },
}

export function createJelly(canvas, { dark = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 20)
  camera.position.set(0, 0, 4.4)

  const look = dark ? LOOKS.dark : LOOKS.light
  const uniforms = {
    uTime: { value: 0 },
    uWobble: { value: 0 },
    uFill: { value: 0 },
    uSlosh: { value: 0 },
    uInk: { value: new Color(look.ink) },
    uLiquid: { value: new Color('#FFE45C') },
    uEmpty: { value: new Color(look.empty) },
    uShine: { value: look.shine },
  }
  const geometry = new IcosahedronGeometry(1, 24)
  const body = new Mesh(geometry, new ShaderMaterial({ uniforms, vertexShader, fragmentShader }))
  const outline = new Mesh(
    geometry,
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader: outlineShader, side: BackSide }),
  )
  outline.scale.setScalar(1.075)
  scene.add(outline, body)

  const timer = new Timer()
  timer.connect(document)
  const done = new Color('#7BDE9B')
  const part = new Color('#FFE45C')

  let size = 0
  const resize = () => {
    const next = canvas.clientWidth
    if (!next || next === size) return
    size = next
    renderer.setSize(size, size, false)
  }

  const frame = () => {
    timer.update()
    uniforms.uTime.value = timer.getElapsed()
    resize()
    body.rotation.y = Math.sin(uniforms.uTime.value * 0.6) * 0.25
    outline.rotation.y = body.rotation.y
    renderer.render(scene, camera)
  }

  return {
    uniforms,
    // Ink turns green once the whole plan is done.
    setFill(value) {
      uniforms.uLiquid.value.copy(value >= 0.999 ? done : part)
    },
    // The theme can change while the ball is on screen.
    setDark(on) {
      const next = on ? LOOKS.dark : LOOKS.light
      uniforms.uInk.value.set(next.ink)
      uniforms.uEmpty.value.set(next.empty)
      uniforms.uShine.value = next.shine
      frame()
    },
    play(on) {
      renderer.setAnimationLoop(on ? frame : null)
      if (!on) frame()
    },
    dispose() {
      renderer.setAnimationLoop(null)
      timer.dispose()
      geometry.dispose()
      body.material.dispose()
      outline.material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
