import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { processCharacterCutout } from '../lib/characterCutout';
import { computePointerTarget } from '../lib/portfolioUtils';
import {
  createManiCharacter,
  HERO_CHARACTER_IMAGE_PATH,
} from '../three/createManiCharacter';
import {
  createStudioEnvironment,
  detectSoftwareGl,
  disposeSceneResources,
  scheduleAfterDraw,
} from '../three/webglHelpers';

interface HeroSceneCanvasProps {
  reducedMotion: boolean;
}

export function HeroSceneCanvas({ reducedMotion }: HeroSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [characterReady, setCharacterReady] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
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

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    const updateCameraFraming = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      camera.position.set(0, 1.78, aspect < 0.8 ? 7.6 : 6.05);
      camera.lookAt(0, 1.62, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(width, height);

    // 3-Point Studio Lighting Rig for the orbiting 3D studio artifacts
    const hemiLight = new THREE.HemisphereLight(0xb8c8ff, 0x1d092b, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.0);
    keyLight.position.set(3.2, 5.4, 4.4);
    scene.add(keyLight);

    const purpleRimLight = new THREE.DirectionalLight(0xc026d3, 2.2);
    purpleRimLight.position.set(-3.8, 3.6, -2.6);
    scene.add(purpleRimLight);

    const coolAccentLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
    coolAccentLight.position.set(3.2, 2.2, -3.4);
    scene.add(coolAccentLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const rig = createManiCharacter(isSoftwareGl, maxAnisotropy);
    scene.add(rig.root);

    let characterTexture: THREE.CanvasTexture | null = null;
    let textureLoadedAt = 0;

    // Load uploaded reference character directly and isolate it cleanly onto transparency
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth || 736;
      const h = img.naturalHeight || 1106;
      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const bounds = processCharacterCutout(imageData.data, w, h);
      ctx.putImageData(imageData, 0, 0);

      const tex = new THREE.CanvasTexture(offscreen);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = Math.min(8, maxAnisotropy);
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;

      characterTexture = tex;
      rig.characterUniforms.uMap.value = tex;

      // Align mesh geometry cleanly to true image aspect & ground shoes right onto floor shadow
      const charHeight = 3.32;
      const charWidth = charHeight * (w / Math.max(1, h));
      const newGeo = new THREE.PlaneGeometry(charWidth, charHeight, 32, 48);
      rig.characterMesh.geometry.dispose();
      rig.characterMesh.geometry = newGeo;

      const bottomMarginFrac = Math.max(0, 1 - bounds.bottomOpaqueRatio);
      rig.characterMesh.position.y =
        charHeight * 0.5 - bottomMarginFrac * charHeight + 0.035;

      textureLoadedAt = performance.now();
      setCharacterReady(true);

      if (reducedMotionRef.current) {
        rig.characterUniforms.uOpacity.value = 1;
        rig.characterUniforms.uReducedMotion.value = 1;
        renderer.render(scene, camera);
      } else {
        startLoop();
      }
    };
    img.src = HERO_CHARACTER_IMAGE_PATH;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer target state (zero React setState in loop)
    const pointer = { x: 0, y: 0 };
    const smoothed = { x: 0, y: 0 };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotionRef.current) return;
      const rect = container.getBoundingClientRect();
      const target = computePointerTarget(event.clientX, event.clientY, rect);
      pointer.x = target.x;
      pointer.y = target.y;
    };

    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nw = Math.max(1, Math.floor(entry.contentRect.width));
      const nh = Math.max(1, Math.floor(entry.contentRect.height));
      renderer.setSize(nw, nh, false);
      updateCameraFraming(nw, nh);
      if (reducedMotionRef.current) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    // Pause when scrolled out of viewport or tab hidden
    let isVisible = true;
    let isContextLost = false;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !document.hidden && !isContextLost) {
          startLoop();
        }
      },
      { rootMargin: '150px 0px 150px 0px' },
    );
    intersectionObserver.observe(container);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      stopLoop();
    };
    const onContextRestored = () => {
      isContextLost = false;
      startLoop();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored,
    );

    let lastTime = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let timerId = 0;
    let running = false;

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

    const renderFrame = (dt: number, elapsedSec: number) => {
      const reduced = reducedMotionRef.current;
      rig.characterUniforms.uReducedMotion.value = reduced ? 1 : 0;

      if (characterTexture) {
        if (reduced) {
          rig.characterUniforms.uOpacity.value = 1;
        } else {
          const fadeElapsed = (performance.now() - textureLoadedAt) / 260;
          rig.characterUniforms.uOpacity.value = Math.min(1, Math.max(0, fadeElapsed));
        }
      }

      if (!reduced) {
        smoothed.x = THREE.MathUtils.damp(smoothed.x, pointer.x, 5.5, dt);
        smoothed.y = THREE.MathUtils.damp(smoothed.y, pointer.y, 5.5, dt);

        rig.characterUniforms.uTime.value = elapsedSec;
        rig.characterUniforms.uPointer.value.set(smoothed.x, smoothed.y);

        // Mouse-responsive 3D perspective turn + subtle floating posture
        rig.characterGroup.rotation.y = smoothed.x * 0.24;
        rig.characterGroup.rotation.x = smoothed.y * 0.065;
        rig.characterGroup.position.x = smoothed.x * 0.12;
        rig.characterGroup.position.y = Math.sin(elapsedSec * 1.15) * 0.014;

        // Orbiting floating 3D studio artifacts
        for (const item of rig.floatingArtifacts) {
          item.mesh.position.y =
            item.basePos.y +
            Math.sin(elapsedSec * item.bobSpeed + item.phase) * item.bobAmp;
          item.mesh.position.x = item.basePos.x - smoothed.x * 0.14;
          item.mesh.rotation.x = elapsedSec * item.rotSpeed.x;
          item.mesh.rotation.y = elapsedSec * item.rotSpeed.y;
          item.mesh.rotation.z = elapsedSec * item.rotSpeed.z;
        }

        rig.sparkInstanced.rotation.y = elapsedSec * 0.06;
      }

      renderer.render(scene, camera);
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
      renderFrame(dt, elapsed);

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

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Render initial frame immediately
    startLoop();

    return () => {
      cancelled = true;
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored,
      );
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (characterTexture) {
        characterTexture.dispose();
      }
      envTexture.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        data-testid="hero-3d-fallback"
        className="w-full h-full flex items-end justify-center pb-2"
      >
        <img
          src={HERO_CHARACTER_IMAGE_PATH}
          alt="Mani 3D character"
          className="max-h-full w-auto object-contain rounded-2xl"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      data-character-ready={characterReady ? 'true' : 'false'}
      className="w-full h-full"
      aria-label="Interactive 3D character of Mani"
      role="img"
    />
  );
}
