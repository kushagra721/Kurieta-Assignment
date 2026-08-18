import { SIMPLEX_NOISE_3D } from './noise.glsl'

/**
 * Shaders for the acts beyond the hero.
 *
 * They share the hero's rules so the page reads as one material world: no
 * textures, no environment maps, no image-based lighting. Everything is
 * analytic — two brand-coloured key lights, a Fresnel term and noise — which is
 * what keeps five separate installations inside a single frame budget.
 */

/* ==========================================================================
   RIBBON — the story act.
   A knotted band that folds through itself: one continuous surface with no
   beginning, which is the About section's argument made geometric. The
   iridescence is a thin-film approximation driven by view angle, so the colour
   shifts as the camera flies past rather than being painted on.
   ========================================================================== */

export const RIBBON_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uWeight;
uniform float uVelocity;

varying vec3  vNormal;
varying vec3  vViewPosition;
varying vec2  vUv;
varying float vFlow;

${SIMPLEX_NOISE_3D}

void main() {
  vUv = uv;

  // A travelling swell along the band's length. Scroll velocity feeds the
  // amplitude, so the ribbon visibly reacts to how hard the visitor scrolls.
  float wave = snoise(vec3(uv.x * 5.0, uv.y * 2.0, uTime * 0.16));
  float swell = wave * (0.09 + abs(uVelocity) * 0.13);

  vec3 displaced = position + normal * swell * uWeight;

  vFlow = wave;
  vNormal = normalize(normalMatrix * normal);

  vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
  vViewPosition = viewPosition.xyz;

  gl_Position = projectionMatrix * viewPosition;
}
`

export const RIBBON_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uWeight;
uniform vec3  uColorSignal;
uniform vec3  uColorSpark;

varying vec3  vNormal;
varying vec3  vViewPosition;
varying vec2  vUv;
varying float vFlow;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPosition);

  float facing = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - facing, 2.6);

  vec3 keyLight = normalize(vec3(0.4, 0.9, 0.55));
  float key = max(dot(N, keyLight), 0.0);
  float spec = pow(max(dot(reflect(-keyLight, N), V), 0.0), 64.0);

  // Thin-film interference, faked: the two brand signals separate as the
  // surface turns away, which is what gives the band its oil-slick edge
  // without a single texture fetch.
  float film = fract(facing * 2.4 + vFlow * 0.28 + uTime * 0.02);
  vec3 iridescent = mix(uColorSignal, uColorSpark, smoothstep(0.25, 0.85, film));

  // The band has to clear the page ground on its own — it is lit from inside
  // rather than by the scene, so the body carries a real tint instead of
  // sitting a hair above the background and disappearing into it.
  vec3 color = uColorSignal * 0.11;
  color += iridescent * fresnel * 2.1;
  color += uColorSignal * pow(key, 1.8) * 0.55;
  color += vec3(0.88, 0.93, 1.0) * spec * 0.85;

  // Fine engraved lines along the band — structure inside the fluid form.
  float rib = smoothstep(0.44, 0.5, abs(fract(vUv.x * 90.0) - 0.5));
  color += uColorSpark * rib * 0.22;

  gl_FragColor = vec4(color * uWeight, uWeight);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/* ==========================================================================
   GALLERY — the work act.
   One curved plane per case study, carrying generative artwork produced
   entirely in the fragment stage. No images are downloaded for the gallery at
   all: five covers cost five draw calls and zero bytes of network.
   ========================================================================== */

export const GALLERY_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uHover;
uniform float uVelocity;

varying vec2  vUv;
varying vec3  vNormal;
varying vec3  vViewPosition;

void main() {
  vUv = uv;

  vec3 displaced = position;

  // The plane bows away from the camera under scroll velocity — the classic
  // WebGL slider "drag", here driven by real scroll rather than a mouse.
  float curve = sin(uv.x * 3.14159) * uVelocity * 0.55;
  displaced.z += curve;

  // Hovering lifts the card toward the camera and flattens the bow.
  displaced.z += uHover * 0.32 * sin(uv.x * 3.14159) * sin(uv.y * 3.14159);

  vNormal = normalize(normalMatrix * normal);

  vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
  vViewPosition = viewPosition.xyz;

  gl_Position = projectionMatrix * viewPosition;
}
`

export const GALLERY_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uHover;
uniform float uWeight;
uniform vec3  uColorA;
uniform vec3  uColorB;

varying vec2  vUv;
varying vec3  vNormal;
varying vec3  vViewPosition;

${SIMPLEX_NOISE_3D}

/* Domain-warped fractal noise — the same family of field the case-study cover
   art uses in the DOM, so the 3D gallery and the 2D cards are recognisably the
   same artwork rather than two unrelated systems. */
float fbm(vec3 p) {
  float sum = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += snoise(p) * amplitude;
    p *= 2.02;
    amplitude *= 0.5;
  }
  return sum;
}

void main() {
  vec2 uv = vUv;
  float t = uTime * 0.05;

  vec3 p = vec3(uv * 2.6, uSeed);
  // Warping the sample point by another noise field is what turns bland
  // clouds into something that looks drawn.
  vec3 warp = vec3(fbm(p + vec3(0.0, 0.0, t)), fbm(p + vec3(4.1, 1.3, t)), 0.0);
  float field = fbm(p + warp * 0.9);

  float bands = smoothstep(-0.15, 0.55, field);
  vec3 color = mix(vec3(0.015, 0.02, 0.05), uColorA, bands);
  color = mix(color, uColorB, smoothstep(0.42, 0.95, field) * 0.85);

  // Contour lines: the strategy layer sitting over the creative one.
  float contour = smoothstep(0.48, 0.5, abs(fract(field * 6.0) - 0.5));
  color += uColorA * contour * (0.06 + uHover * 0.16);

  // The planes must never announce themselves as rectangles. A generous edge
  // fade plus a radial falloff turns each cover into a cloud of its own colour
  // hanging in the dark, which is what lets the wall sit behind live headline
  // type without cutting a visible box through it.
  vec2 edge = smoothstep(vec2(0.0), vec2(0.34), uv) *
              smoothstep(vec2(0.0), vec2(0.34), 1.0 - uv);
  float mask = edge.x * edge.y;
  mask *= 1.0 - smoothstep(0.24, 0.62, length(uv - 0.5));

  // Rim light along the silhouette, lifted while hovered.
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPosition);
  float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  color += uColorA * fresnel * (0.25 + uHover * 0.5);

  // Dormant covers sit well back; the focused one comes forward. The gap
  // between the two is what makes browsing the row feel like it is doing
  // something rather than lighting everything at once.
  color *= 0.3 + uHover * 0.85;

  gl_FragColor = vec4(color * uWeight, mask * uWeight);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/* ==========================================================================
   NODE — the services act.
   One instanced solid per practice. The colour and scale of each instance are
   driven from the DOM: opening a service row lights its node. This is the
   brief's "responds to the user" requirement answered with the page's own
   content rather than a generic mouse-follow.
   ========================================================================== */

export const NODE_VERTEX = /* glsl */ `
uniform float uTime;

attribute float aActive;
attribute float aPhase;

varying vec3  vNormal;
varying vec3  vViewPosition;
varying float vActive;

void main() {
  vActive = aActive;
  vNormal = normalize(normalMatrix * normal);

  // Each node breathes on its own phase, and the active one breathes harder.
  float breathe = 1.0 + sin(uTime * 0.9 + aPhase) * (0.02 + aActive * 0.05);
  vec3 displaced = position * breathe;

  vec4 mvPosition = instanceMatrix * vec4(displaced, 1.0);
  mvPosition = modelViewMatrix * mvPosition;
  vViewPosition = mvPosition.xyz;

  gl_Position = projectionMatrix * mvPosition;
}
`

export const NODE_FRAGMENT = /* glsl */ `
uniform vec3  uColorSignal;
uniform vec3  uColorSpark;
uniform float uWeight;

varying vec3  vNormal;
varying vec3  vViewPosition;
varying float vActive;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPosition);

  float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.4);
  float key = max(dot(N, normalize(vec3(0.5, 0.8, 0.6))), 0.0);

  // Dormant practices sit in Electric Blue; the open one warms toward Crimson.
  vec3 tint = mix(uColorSignal, uColorSpark, vActive);

  vec3 color = vec3(0.02, 0.028, 0.06);
  color += tint * pow(key, 2.0) * (0.25 + vActive * 0.55);
  color += tint * fresnel * (0.7 + vActive * 1.3);

  gl_FragColor = vec4(color * uWeight, uWeight);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
