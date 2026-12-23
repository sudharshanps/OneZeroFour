import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Ganache3DVisual() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const testCanvas = document.createElement('canvas');
    if (!(testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))) {
      setFallback(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 380;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 2.1, 5.2);
    camera.lookAt(0, 0.25, 0);

    const hemi = new THREE.HemisphereLight(0xf8f4ec, 0x3b2419, 0.9);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffdfb8, 2.3);
    key.position.set(3.5, 5.5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xd9b08c, 1.0);
    rim.position.set(-3.5, 2.0, -3.0);
    scene.add(rim);

    // Composite 3D chocolate ganache cake + whipped vanilla cream swirl
    const cakeGroup = new THREE.Group();
    const spongeGeo = new THREE.CylinderGeometry(1.12, 1.14, 0.72, 48);
    const spongeMat = new THREE.MeshStandardMaterial({
      color: 0x3b2318,
      roughness: 0.88,
      metalness: 0.0,
    });
    const sponge = new THREE.Mesh(spongeGeo, spongeMat);
    sponge.position.y = 0.0;
    cakeGroup.add(sponge);

    // Ceramic stoneware cake plate
    const plateGeo = new THREE.CylinderGeometry(1.42, 1.24, 0.1, 48);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0xefe5d6,
      roughness: 0.52,
      metalness: 0.04,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.4;
    cakeGroup.add(plate);

    // Whipped vanilla cream organic ring swirl
    const creamPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i += 1) {
      const a = (i / 48) * Math.PI * 2;
      const r = 0.88 + Math.sin(a * 6) * 0.045;
      creamPts.push(new THREE.Vector3(Math.cos(a) * r, 0.42 + Math.cos(a * 6) * 0.025, Math.sin(a) * r));
    }
    const creamCurve = new THREE.CatmullRomCurve3(creamPts, true);
    const creamGeo = new THREE.TubeGeometry(creamCurve, 64, 0.14, 14, true);
    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xf7f0e4,
      roughness: 0.62,
      metalness: 0.0,
    });
    const creamMesh = new THREE.Mesh(creamGeo, creamMat);
    cakeGroup.add(creamMesh);

    // Glossy dark chocolate ganache top cap with organic drips
    const ganacheMat = new THREE.MeshPhysicalMaterial({
      color: 0x26140c,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 0.96,
      clearcoatRoughness: 0.08,
    });
    const capGeo = new THREE.CylinderGeometry(1.14, 1.15, 0.18, 48);
    const cap = new THREE.Mesh(capGeo, ganacheMat);
    cap.position.y = 0.34;
    cakeGroup.add(cap);

    const dripDisposables: THREE.BufferGeometry[] = [];
    const dripAngles = [0.2, 0.9, 1.65, 2.35, 3.1, 3.85, 4.7, 5.5];
    dripAngles.forEach((angle, idx) => {
      const len = 0.24 + ((idx * 37) % 10) * 0.032;
      const dGeo = new THREE.CapsuleGeometry(0.055 + (idx % 2) * 0.014, len, 6, 12);
      dripDisposables.push(dGeo);
      const drip = new THREE.Mesh(dGeo, ganacheMat);
      drip.position.set(Math.cos(angle) * 1.13, 0.34 - len * 0.52, Math.sin(angle) * 1.13);
      cakeGroup.add(drip);
    });

    // Sculpted chocolate curl garnish on top
    const curlGeo = new THREE.TorusGeometry(0.28, 0.055, 12, 32, Math.PI * 1.45);
    const curl = new THREE.Mesh(curlGeo, ganacheMat);
    curl.position.set(0.04, 0.72, 0.02);
    curl.rotation.set(Math.PI / 2 - 0.55, 0.3, 0.4);
    cakeGroup.add(curl);

    cakeGroup.rotation.x = 0.14;
    scene.add(cakeGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const onResize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const tick = (now?: number) => {
      if (disposed) return;
      const tNow = now ?? performance.now();
      const dt = Math.min((tNow - lastTime) / 1000, 0.08);
      lastTime = tNow;

      if (!prefersReduced) {
        elapsed += dt;
        cakeGroup.rotation.y = elapsed * 0.35;
        cakeGroup.position.y = Math.sin(elapsed * 0.95) * 0.07;
      }

      renderer.render(scene, camera);
      if (prefersReduced) return;
      if (isSoftwareGl) afterDraw(() => tick());
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      spongeGeo.dispose();
      spongeMat.dispose();
      plateGeo.dispose();
      plateMat.dispose();
      creamGeo.dispose();
      creamMat.dispose();
      ganacheMat.dispose();
      capGeo.dispose();
      curlGeo.dispose();
      dripDisposables.forEach((d) => d.dispose());
      envTarget.texture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <img
        src="/src/assets/images/ganache_cream_editorial_1798004228477.jpg"
        alt="Chocolate ganache over whipped vanilla cream"
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full select-none"
      aria-label="Interactive rotating 3D chocolate ganache cake with whipped cream swirl"
    />
  );
}
