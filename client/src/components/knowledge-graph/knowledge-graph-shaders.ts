import * as THREE from "three";

/**
 * Custom GLSL Shaders for StudyMate-AI's 3D Knowledge Graph (Checkpoint 2):
 * - Both factories return manually owned `THREE.ShaderMaterial` instances.
 * - Consumers must mount them with `dispose={null}` and explicitly call
 *   `.dispose()` inside `useEffect` cleanup (never allocate inside `useFrame`).
 */

const EDGE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const EDGE_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform float uPhase;
  uniform float uActive;
  uniform float uReduceMotion;
  uniform vec3 uBaseColor;
  uniform vec3 uPulseColor;

  varying vec2 vUv;

  void main() {
    float speed = mix(0.20, 0.38, uActive);
    float travel = fract(vUv.x - uTime * speed + uPhase);

    // Smooth travelling packet along the curve (suppressed under reduced motion)
    float head = smoothstep(0.0, 0.14, travel);
    float tail = 1.0 - smoothstep(0.14, 0.38, travel);
    float pulse = head * tail * (1.0 - uReduceMotion);

    // Static directional clarity when reduced motion disables travelling motion
    float staticFlow = mix(0.16, 0.72, uActive) * (0.65 + 0.35 * vUv.x) * uReduceMotion;

    float highlight = clamp(max(pulse * mix(0.55, 1.0, uActive), staticFlow), 0.0, 1.0);
    vec3 color = mix(uBaseColor, uPulseColor, clamp(uActive * 0.62 + highlight * 0.75, 0.0, 1.0));

    float baseAlpha = mix(0.36, 0.76, uActive);
    float alpha = clamp(baseAlpha + pulse * mix(0.18, 0.30, uActive), 0.0, 0.92);

    gl_FragColor = vec4(color, alpha);
  }
`;

const HALO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform float uStrength;
  uniform float uReduceMotion;
  uniform vec3 uColor;

  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    // Rendered on THREE.BackSide around the solid inner node:
    // dot(normal, -viewDir) peaks behind the center (occluded by depthTest)
    // and fades cleanly to 0 at the outer sphere silhouette (zero hard border).
    float rim = clamp(dot(normalize(vNormalView), -normalize(vViewDir)), 0.0, 1.0);
    float radialFalloff = pow(rim, 2.5);

    float breathe = 1.0 + 0.07 * sin(uTime * 1.6) * (1.0 - uReduceMotion);
    float alpha = clamp(radialFalloff * uStrength * breathe, 0.0, 0.42);

    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createEdgePulseMaterial(phase: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: EDGE_VERTEX_SHADER,
    fragmentShader: EDGE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phase },
      uActive: { value: 0 },
      uReduceMotion: { value: 0 },
      uBaseColor: { value: new THREE.Color("#C7D2FE") },
      uPulseColor: { value: new THREE.Color("#4F46E5") },
    },
  });
}

export function createNodeHaloMaterial(colorHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: HALO_VERTEX_SHADER,
    fragmentShader: HALO_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      uTime: { value: 0 },
      uStrength: { value: 0 },
      uReduceMotion: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
    },
  });
}
