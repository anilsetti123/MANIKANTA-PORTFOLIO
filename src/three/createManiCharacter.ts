import * as THREE from 'three';
import { createRadialShadowTexture } from './webglHelpers';

export const HERO_CHARACTER_IMAGE_PATH =
  '/assets/aistudio/aab94732cf8c673fd89b8b3490d42dc9_6e87f889.jpg';

export interface FloatingArtifact {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  phase: number;
  bobAmp: number;
  bobSpeed: number;
  rotSpeed: THREE.Vector3;
}

export interface ManiCharacterUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uMap: THREE.IUniform<THREE.Texture | null>;
  uTime: THREE.IUniform<number>;
  uPointer: THREE.IUniform<THREE.Vector2>;
  uOpacity: THREE.IUniform<number>;
  uReducedMotion: THREE.IUniform<number>;
}

export interface ManiCharacterRig {
  root: THREE.Group;
  characterGroup: THREE.Group;
  characterMesh: THREE.Mesh;
  characterUniforms: ManiCharacterUniforms;
  floatingArtifacts: FloatingArtifact[];
  sparkInstanced: THREE.InstancedMesh;
}

const CHARACTER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying float vRelief;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Height factor pinned at shoes (uv.y == 0) and increasing smoothly to crown (uv.y == 1)
    float h = clamp(uv.y, 0.0, 1.0);
    float motionScale = 1.0 - uReducedMotion;

    // Subtle organic 3D torso/head relief curvature for real 3D parallax when turning
    float cx = (uv.x - 0.5) * 2.0;
    float bodyMask = smoothstep(0.04, 0.22, h) * (1.0 - 0.14 * smoothstep(0.88, 1.0, h));
    float relief = cos(clamp(cx * 2.15, -1.5707, 1.5707)) * 0.22 * bodyMask;
    pos.z += relief;
    vRelief = relief;

    // Smooth studio breathing centered on chest/shoulders
    float chestMask = exp(-pow((h - 0.67) / 0.19, 2.0));
    float breath = sin(uTime * 1.85) * motionScale;
    pos.y += breath * 0.016 * smoothstep(0.08, 0.95, h);
    pos.z += breath * 0.032 * chestMask;
    pos.x *= 1.0 + breath * 0.007 * chestMask;

    // Natural pinned-foot subtle upper-body sway
    float sway = sin(uTime * 1.05) * 0.02 * pow(h, 1.6) * motionScale;
    pos.x += sway;

    // Mouse-responsive 3D head & shoulder look-parallax (shoes stay planted)
    float headBias = smoothstep(0.16, 0.96, h);
    pos.x += uPointer.x * 0.095 * headBias * motionScale;
    pos.y += -uPointer.y * 0.032 * headBias * motionScale;
    pos.z += uPointer.x * cx * 0.065 * headBias * motionScale;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CHARACTER_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying float vRelief;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.02) discard;

    vec3 col = tex.rgb;

    // Gentle floor grounding ambient occlusion along bottom sole edge
    float floorAo = smoothstep(0.0, 0.048, vUv.y);
    col *= mix(0.86, 1.0, floorAo);

    // Subtle dark-studio rim lighting so the character blends naturally into #050505
    float edgeGlow = smoothstep(0.96, 0.25, tex.a) + (1.0 - clamp(vRelief / 0.22, 0.0, 1.0)) * 0.14;
    float leftSide = smoothstep(0.56, 0.25, vUv.x);
    float rightSide = smoothstep(0.44, 0.75, vUv.x);
    float upperMask = smoothstep(0.09, 0.36, vUv.y);

    vec3 violetRim = vec3(0.52, 0.18, 0.88) * leftSide * edgeGlow * upperMask * 0.16;
    vec3 coolRim = vec3(0.52, 0.74, 0.98) * rightSide * edgeGlow * upperMask * 0.11;

    float keyFocus = 0.98 + 0.035 * clamp(1.0 - length(vUv - vec2(0.52 + uPointer.x * 0.07, 0.74)), 0.0, 1.0);
    col = col * keyFocus + violetRim + coolRim;

    // Guard plane perimeter against any bilinear texture-edge bleed
    float edgePad =
      smoothstep(0.0, 0.01, vUv.x) *
      smoothstep(1.0, 0.99, vUv.x) *
      smoothstep(0.0, 0.01, vUv.y) *
      smoothstep(1.0, 0.99, vUv.y);
    float finalAlpha = tex.a * edgePad * uOpacity;
    if (finalAlpha < 0.02) discard;

    gl_FragColor = vec4(col, finalAlpha);
    #include <colorspace_fragment>
  }
`;

export function createManiCharacter(
  isSoftwareGl: boolean,
  _maxAnisotropy: number,
): ManiCharacterRig {
  const root = new THREE.Group();
  const characterGroup = new THREE.Group();
  root.add(characterGroup);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.14,
    metalness: 0.96,
    clearcoat: 0.9,
  });

  const purpleAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0x9333ea,
    emissive: 0x581c87,
    emissiveIntensity: 0.48,
    roughness: 0.16,
    metalness: 0.82,
    clearcoat: 1.0,
  });

  const glassPurpleMat = new THREE.MeshPhysicalMaterial({
    color: 0xc084fc,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.36,
    roughness: 0.08,
    metalness: 0.28,
    clearcoat: 1.0,
    transmission: isSoftwareGl ? 0 : 0.75,
    thickness: 1.1,
    ior: 1.5,
    transparent: true,
    opacity: isSoftwareGl ? 0.84 : 1,
  });

  // Ground Contact Shadow & Subtle Violet Studio Floor Ring
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.12, 40),
    new THREE.MeshBasicMaterial({
      map: createRadialShadowTexture(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.set(0, 0.015, 0);
  root.add(shadowDisc);

  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.007, 8, 64),
    new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.38,
    }),
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.set(0, 0.02, 0);
  root.add(floorRing);

  // === UPLOADED REFERENCE 3D ANIMATED CHARACTER MESH (2.5D/3D RELIEF + SHADER MOTION) ===
  const charHeight = 3.24;
  const charAspect = 736 / 1106;
  const charWidth = charHeight * charAspect;

  const characterUniforms: ManiCharacterUniforms = {
    uMap: { value: null },
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uOpacity: { value: 0 },
    uReducedMotion: { value: 0 },
  };

  const characterGeo = new THREE.PlaneGeometry(charWidth, charHeight, 32, 48);
  const characterMat = new THREE.ShaderMaterial({
    uniforms: characterUniforms,
    vertexShader: CHARACTER_VERTEX_SHADER,
    fragmentShader: CHARACTER_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
  });

  const characterMesh = new THREE.Mesh(characterGeo, characterMat);
  characterMesh.position.set(0, charHeight * 0.5 + 0.03, 0);
  characterGroup.add(characterMesh);

  // === SUBTLE FLOATING 3D STUDIO ARTIFACTS ORBITING AROUND MANI ===
  const floatingArtifacts: FloatingArtifact[] = [];

  // 1. Iridescent purple torus knot (upper left)
  const knotMesh = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.17, 0.05, 64, 14),
    glassPurpleMat,
  );
  knotMesh.position.set(-1.42, 2.38, -0.35);
  root.add(knotMesh);
  floatingArtifacts.push({
    mesh: knotMesh,
    basePos: knotMesh.position.clone(),
    phase: 0.4,
    bobAmp: 0.1,
    bobSpeed: 1.2,
    rotSpeed: new THREE.Vector3(0.3, 0.46, 0.16),
  });

  // 2. Extruded metallic Play-Prism (upper right — AI Promotional Videos)
  const playShape = new THREE.Shape();
  playShape.moveTo(-0.13, -0.16);
  playShape.lineTo(0.19, 0);
  playShape.lineTo(-0.13, 0.16);
  playShape.closePath();

  const playGeo = new THREE.ExtrudeGeometry(playShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  playGeo.center();
  const playMesh = new THREE.Mesh(playGeo, purpleAccentMat);
  playMesh.position.set(1.44, 2.28, -0.22);
  root.add(playMesh);
  floatingArtifacts.push({
    mesh: playMesh,
    basePos: playMesh.position.clone(),
    phase: 2.1,
    bobAmp: 0.09,
    bobSpeed: 1.05,
    rotSpeed: new THREE.Vector3(0.18, -0.5, 0.22),
  });

  // 3. Brushed Chrome Octahedron (lower left)
  const octaMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.155, 0),
    chromeMat,
  );
  octaMesh.position.set(-1.26, 1.12, 0.16);
  root.add(octaMesh);
  floatingArtifacts.push({
    mesh: octaMesh,
    basePos: octaMesh.position.clone(),
    phase: 3.7,
    bobAmp: 0.085,
    bobSpeed: 1.3,
    rotSpeed: new THREE.Vector3(-0.32, 0.4, 0.2),
  });

  // 4. Sculpted Orbital Chrome Ring with violet pearl (lower right)
  const orbitGroup = new THREE.Group();
  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.022, 12, 36),
    chromeMat,
  );
  orbitGroup.add(ringMesh);
  const pearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 16, 14),
    purpleAccentMat,
  );
  pearl.position.set(0.19, 0, 0);
  orbitGroup.add(pearl);
  orbitGroup.position.set(1.28, 1.18, 0.18);
  root.add(orbitGroup);
  floatingArtifacts.push({
    mesh: orbitGroup,
    basePos: orbitGroup.position.clone(),
    phase: 5.0,
    bobAmp: 0.09,
    bobSpeed: 1.15,
    rotSpeed: new THREE.Vector3(0.38, 0.26, -0.34),
  });

  // === SUBTLE AMBIENT INSTANCED MICRO-SPARKS ===
  const sparkCount = 20;
  const sparkGeo = new THREE.IcosahedronGeometry(0.015, 0);
  const sparkMat = new THREE.MeshStandardMaterial({
    color: 0xe9d5ff,
    emissive: 0x9333ea,
    emissiveIntensity: 0.6,
    roughness: 0.25,
    metalness: 0.5,
  });
  const sparkInstanced = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
  sparkInstanced.frustumCulled = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < sparkCount; i++) {
    const angle = (i / sparkCount) * Math.PI * 2;
    const radius = 1.45 + (i % 4) * 0.24;
    const height = 0.58 + ((i * 0.41) % 2.45);
    const sx = Math.cos(angle) * radius;
    const sz = Math.sin(angle) * 0.45 - 0.85;
    dummy.position.set(sx, height, sz);
    const scale = 0.6 + (i % 3) * 0.24;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    sparkInstanced.setMatrixAt(i, dummy.matrix);
  }
  sparkInstanced.instanceMatrix.needsUpdate = true;
  root.add(sparkInstanced);

  return {
    root,
    characterGroup,
    characterMesh,
    characterUniforms,
    floatingArtifacts,
    sparkInstanced,
  };
}
