import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { computePointerTarget } from '../lib/portfolioUtils';
import {
  createStudioEnvironment,
  detectSoftwareGl,
  disposeSceneResources,
  scheduleAfterDraw,
} from '../three/webglHelpers';

interface AboutObjectsCanvasProps {
  reducedMotion: boolean;
}

export function AboutObjectsCanvas({ reducedMotion }: AboutObjectsCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 0, 7.6);

    const hemi = new THREE.HemisphereLight(0xc4b5fd, 0x11051d, 1.0);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.9);
    key.position.set(4, 5, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xc026d3, 2.2);
    rim.position.set(-5, -2, 3);
    scene.add(rim);

    // Materials matching the signature iridescent chrome & purple-glass aesthetic
    const cobaltGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.65,
      clearcoat: 1.0,
    });

    const violetGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xa855f7,
      emissive: 0x6b21a8,
      emissiveIntensity: 0.38,
      roughness: 0.12,
      metalness: 0.72,
      clearcoat: 1.0,
    });

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.94,
      clearcoat: 1.0,
    });

    // 4 Corner Floating 3D Studio Objects (composite multi-part groups)
    interface CornerObject {
      group: THREE.Group;
      unitPos: [number, number, number];
      phase: number;
      rot: [number, number, number];
    }

    const objects: CornerObject[] = [];

    // 1. Top-Left: Sculpted Cobalt-Silver Crescent & Orbital Ring
    const topLeft = new THREE.Group();
    const crescent = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.14, 18, 36, Math.PI * 1.25),
      cobaltGlassMat,
    );
    crescent.rotation.z = 0.65;
    topLeft.add(crescent);
    const crescentCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      chromeMat,
    );
    crescentCore.position.set(0.12, 0.05, 0.06);
    topLeft.add(crescentCore);
    scene.add(topLeft);
    objects.push({
      group: topLeft,
      unitPos: [-1, 1, 0],
      phase: 0.2,
      rot: [0.3, 0.45, 0.18],
    });

    // 2. Top-Right: Beveled Violet Studio Block (4 studs + glass frame)
    const topRight = new THREE.Group();
    const blockBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.46, 0.66),
      violetGlassMat,
    );
    topRight.add(blockBase);
    const studGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.14, 18);
    [
      [-0.16, 0.28, -0.16],
      [0.16, 0.28, -0.16],
      [-0.16, 0.28, 0.16],
      [0.16, 0.28, 0.16],
    ].forEach(([sx, sy, sz]) => {
      const stud = new THREE.Mesh(studGeo, chromeMat);
      stud.position.set(sx, sy, sz);
      topRight.add(stud);
    });
    scene.add(topRight);
    objects.push({
      group: topRight,
      unitPos: [1, 1, 0],
      phase: 1.6,
      rot: [0.25, -0.4, 0.2],
    });

    // 3. Bottom-Left: Chrome Sculpted Disc Emblem
    const bottomLeft = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.075, 16, 40),
      violetGlassMat,
    );
    bottomLeft.add(outerRing);
    const innerKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.2, 0.055, 56, 12),
      chromeMat,
    );
    bottomLeft.add(innerKnot);
    scene.add(bottomLeft);
    objects.push({
      group: bottomLeft,
      unitPos: [-0.88, -1, 0.2],
      phase: 3.1,
      rot: [-0.28, 0.5, 0.15],
    });

    // 4. Bottom-Right: Extruded 3D Metallic Cursor Pointer Arrow
    const bottomRight = new THREE.Group();
    const cursorShape = new THREE.Shape();
    cursorShape.moveTo(0, 0.45);
    cursorShape.lineTo(-0.34, -0.22);
    cursorShape.lineTo(-0.08, -0.14);
    cursorShape.lineTo(0.06, -0.44);
    cursorShape.lineTo(0.18, -0.38);
    cursorShape.lineTo(0.05, -0.08);
    cursorShape.lineTo(0.32, -0.02);
    cursorShape.closePath();

    const cursorGeo = new THREE.ExtrudeGeometry(cursorShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    cursorGeo.center();
    const cursorMesh = new THREE.Mesh(cursorGeo, chromeMat);
    bottomRight.add(cursorMesh);

    const cursorTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.022, 10, 32),
      violetGlassMat,
    );
    cursorTrim.rotation.x = 0.65;
    bottomRight.add(cursorTrim);
    scene.add(bottomRight);
    objects.push({
      group: bottomRight,
      unitPos: [0.88, -1, 0.2],
      phase: 4.4,
      rot: [0.22, -0.38, -0.25],
    });

    const layoutCorners = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const vHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const hHalf = vHalf * aspect;
      const isCompact = w < 640;
      const xSpread = hHalf * (isCompact ? 0.68 : 0.78);
      const ySpread = vHalf * (isCompact ? 0.76 : 0.68);
      const scale = isCompact ? 0.62 : 1.0;

      for (const obj of objects) {
        obj.group.scale.setScalar(scale);
        obj.group.userData.baseX = obj.unitPos[0] * xSpread;
        obj.group.userData.baseY = obj.unitPos[1] * ySpread;
        obj.group.userData.baseZ = obj.unitPos[2];
        obj.group.position.set(
          obj.group.userData.baseX,
          obj.group.userData.baseY,
          obj.group.userData.baseZ,
        );
      }
    };

    layoutCorners(width, height);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = { x: 0, y: 0 };
    const smoothed = { x: 0, y: 0 };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotionRef.current) return;
      const rect = container.getBoundingClientRect();
      const target = computePointerTarget(event.clientX, event.clientY, rect);
      pointer.x = target.x;
      pointer.y = target.y;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nw = Math.max(1, Math.floor(entry.contentRect.width));
      const nh = Math.max(1, Math.floor(entry.contentRect.height));
      renderer.setSize(nw, nh, false);
      layoutCorners(nw, nh);
      if (reducedMotionRef.current) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    let isVisible = false;
    let isContextLost = false;
    let frameId = 0;
    let timerId = 0;
    let running = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const stopLoop = () => {
      running = false;
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
    };

    const tick = () => {
      if (!running || !isVisible || document.hidden || isContextLost) {
        running = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;
      elapsed += dt;

      if (!reducedMotionRef.current) {
        smoothed.x = THREE.MathUtils.damp(smoothed.x, pointer.x, 4.5, dt);
        smoothed.y = THREE.MathUtils.damp(smoothed.y, pointer.y, 4.5, dt);

        for (const obj of objects) {
          obj.group.position.x =
            obj.group.userData.baseX + smoothed.x * 0.24 * obj.unitPos[0];
          obj.group.position.y =
            obj.group.userData.baseY +
            Math.sin(elapsed * 1.15 + obj.phase) * 0.16 -
            smoothed.y * 0.18;
          obj.group.rotation.x = elapsed * obj.rot[0] + smoothed.y * 0.35;
          obj.group.rotation.y = elapsed * obj.rot[1] + smoothed.x * 0.35;
          obj.group.rotation.z = elapsed * obj.rot[2];
        }
      }

      renderer.render(scene, camera);

      if (reducedMotionRef.current) {
        running = false;
        return;
      }

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (running || isContextLost || document.hidden || !isVisible) return;
      running = true;
      lastTime = performance.now();
      tick();
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '200px 0px 200px 0px' },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (isVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      stopLoop();
    };
    const onContextRestored = () => {
      isContextLost = false;
      if (isVisible) startLoop();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored,
    );

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored,
      );
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      envTexture.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="about-3d-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
