import { SIMPLEX_NOISE_3D } from './noise.glsl'

/**
 * The Kurieta Core — vertex stage.
 *
 * The surface is a sphere pushed around by two octaves of simplex noise. The
 * important part is the normal: rather than shipping the geometry's original
 * normals (which would light a shape that is no longer there), the displaced
 * surface is sampled three times — at the vertex and at two small steps along
 * its tangent basis — and the true normal is recovered from the cross product.
 * Three extra noise lookups per vertex buys correct, liquid-looking lighting
 * on a mesh that is still only a few thousand triangles.
 *
 * `uPointer` bulges the surface toward the cursor and `uPulse` is a one-shot
 * ripple fired on click, so the object is genuinely reacting to the visitor
 * rather than playing a loop near them.
 */
export const CORE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform vec2  uPointer;
uniform float uPulse;
uniform float uScroll;

varying vec3  vNormal;
varying vec3  vViewPosition;
varying float vDisplacement;

${SIMPLEX_NOISE_3D}

float fieldAt(vec3 p) {
  float slow = snoise(p * uFrequency + vec3(0.0, 0.0, uTime * 0.22));
  float fast = snoise(p * uFrequency * 2.35 + vec3(uTime * 0.16, 0.0, 0.0));
  float detail = snoise(p * uFrequency * 5.1 - vec3(0.0, uTime * 0.1, 0.0));

  // Scroll deepens the turbulence as the visitor moves into the page: the
  // calm opening statement gradually becomes something more restless.
  float turbulence = 1.0 + uScroll * 0.85;

  return (slow * 0.62 + fast * 0.26 + detail * 0.12) * turbulence;
}

vec3 displace(vec3 p) {
  vec3 dir = normalize(p);
  float field = fieldAt(p);

  // Cursor attraction: a soft bulge on the hemisphere facing the pointer.
  float towardPointer = max(dot(dir, normalize(vec3(uPointer * 1.4, 1.0))), 0.0);
  float bulge = pow(towardPointer, 3.0) * 0.28;

  // Click ripple travelling outward from the pointer-facing side.
  float ripple = sin(towardPointer * 9.0 - uPulse * 7.0) * uPulse * 0.16;

  return p + dir * (field * uAmplitude + bulge + ripple);
}

void main() {
  // Build an arbitrary but stable tangent basis around the original normal.
  vec3 tangent = normalize(cross(normal, abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 bitangent = cross(normal, tangent);

  const float EPS = 0.035;
  vec3 displaced = displace(position);
  vec3 neighbourT = displace(position + tangent * EPS);
  vec3 neighbourB = displace(position + bitangent * EPS);

  vec3 recomputedNormal = normalize(cross(neighbourT - displaced, neighbourB - displaced));
  // The cross product's winding flips depending on the tangent basis; align it
  // with the original outward normal so lighting never inverts.
  recomputedNormal *= sign(dot(recomputedNormal, normal));

  vDisplacement = length(displaced) - length(position);
  vNormal = normalize(normalMatrix * recomputedNormal);

  vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
  vViewPosition = viewPosition.xyz;

  gl_Position = projectionMatrix * viewPosition;
}
`

/**
 * The Kurieta Core — fragment stage.
 *
 * No environment map, no image-based lighting, no post-processing pass: the
 * whole material is two analytic key lights plus a Fresnel term, tinted
 * between Electric Blue and Crimson. That keeps the brand's two signals
 * literally in the light, and keeps the scene at zero texture bandwidth —
 * which is what lets it run on a phone.
 */
export const CORE_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3  uColorSignal;
uniform vec3  uColorSpark;
uniform vec3  uColorBase;
uniform float uIntensity;

varying vec3  vNormal;
varying vec3  vViewPosition;
varying float vDisplacement;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPosition);

  float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.1);

  // Two key lights, one per brand signal. Electric Blue does the lighting
  // work; Crimson is held back as a rim accent so the object stays a deep,
  // premium object rather than a saturated gradient ball.
  vec3 keyLight  = normalize(vec3(0.55, 0.85, 0.6));
  vec3 fillLight = normalize(vec3(-0.85, -0.3, 0.25));

  float key  = max(dot(N, keyLight), 0.0);
  float fill = max(dot(N, fillLight), 0.0);
  float spec = pow(max(dot(reflect(-keyLight, N), V), 0.0), 96.0);

  // Obsidian, not neon. The body stays close to the page ground and the
  // colour arrives at the silhouette, where the Fresnel term peaks — so the
  // object reads as a dense, lit solid rather than a glowing gradient.
  vec3 color = uColorBase * (0.7 + key * 0.3);
  color += uColorSignal * pow(key, 2.2) * 0.5;
  // Cool steel fill rather than a second colour: two saturated lights on one
  // object is what turns a sculpture into a plasma ball.
  color += vec3(0.09, 0.12, 0.26) * fill * 0.55;

  // Thin-film interference along the rim. The two brand signals separate by
  // view angle and surface height, which gives the silhouette an oil-slick
  // shift as the camera moves — depth information the eye reads as material
  // quality, for the cost of one mix.
  float film = fract(fresnel * 1.6 + vDisplacement * 1.4 + uTime * 0.015);
  vec3 rimTint = mix(uColorSignal, uColorSpark, smoothstep(0.3, 0.9, film));
  color += rimTint * fresnel * 0.62;

  // Crimson is the accent, not a light. It is allowed in only where the
  // surface both crests and turns away — a moving edge of heat on a cold
  // object, which is exactly the balance the brand strikes.
  float band = sin(vDisplacement * 6.0 + uTime * 0.28) * 0.5 + 0.5;
  color += uColorSpark * smoothstep(0.86, 1.0, band) * fresnel * 1.25;

  color += vec3(0.86, 0.9, 1.0) * spec * 0.42;

  // uIntensity is the act weight: the object dissolves out of the frame
  // rather than being switched off, so acts can cross-fade through each other.
  gl_FragColor = vec4(color * uIntensity, uIntensity);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/**
 * Additive glow shell.
 *
 * Rendered on a slightly larger, back-faced copy of the core. It fakes the
 * bloom that a post-processing pass would give us for a fraction of the cost:
 * no render targets, no extra full-screen draws, and it stays sharp on mobile
 * where a real bloom would have to be resolution-halved anyway.
 */
export const GLOW_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform float uScroll;

varying float vRim;

${SIMPLEX_NOISE_3D}

void main() {
  vec3 dir = normalize(position);
  float slow = snoise(position * uFrequency + vec3(0.0, 0.0, uTime * 0.22));
  vec3 displaced = position + dir * slow * uAmplitude * (1.0 + uScroll * 0.6);

  vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
  vec3 transformedNormal = normalize(normalMatrix * dir);

  vRim = pow(1.0 - abs(dot(transformedNormal, normalize(-viewPosition.xyz))), 2.2);

  gl_Position = projectionMatrix * viewPosition;
}
`

export const GLOW_FRAGMENT = /* glsl */ `
uniform vec3  uColorSignal;
uniform vec3  uColorSpark;
uniform float uOpacity;

varying float vRim;

void main() {
  // Weighted toward Electric Blue; Crimson only reaches the very outer rim.
  vec3 color = mix(uColorSignal, uColorSpark, smoothstep(0.65, 1.0, vRim));
  gl_FragColor = vec4(color, vRim * uOpacity);
}
`

/**
 * Particle field.
 *
 * One draw call for the entire constellation. Size is attenuated by distance
 * in the vertex shader and the fragment stage discards outside a soft disc, so
 * there is no texture to fetch and no alpha-sorted quad soup.
 */
export const PARTICLE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uScroll;
uniform vec2  uPointer;

attribute float aScale;
attribute float aOffset;

varying float vAlpha;

void main() {
  vec3 pos = position;

  // Slow orbital drift, phase-offset per particle so nothing pulses in unison.
  float t = uTime * 0.08 + aOffset;
  pos.x += sin(t) * 0.35;
  pos.y += cos(t * 0.8) * 0.28;
  pos.z += sin(t * 0.6) * 0.35;

  // Depth-scaled pointer parallax: near particles move more than far ones.
  float depth = smoothstep(-6.0, 6.0, pos.z);
  pos.xy += uPointer * depth * 0.6;

  // Scroll pulls the field back and dims it as the hero recedes.
  pos.z -= uScroll * 4.0;

  vec4 viewPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = uSize * aScale * (12.0 / -viewPosition.z);

  vAlpha = (1.0 - uScroll * 0.85) * (0.35 + depth * 0.65);
}
`

export const PARTICLE_FRAGMENT = /* glsl */ `
uniform vec3 uColor;

varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float falloff = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(uColor, falloff * vAlpha);
}
`
