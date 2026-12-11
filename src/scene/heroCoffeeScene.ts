import * as THREE from 'three';
import gsap from 'gsap';
import { REAL_ASSETS } from '../data/cafeData';
import {
  computeHero3DLayout,
  computeHero3DRigPose,
  type Hero3DState,
} from '../utils/animationMath';

export interface Hero3DController {
  draw: () => void;
  requestRender: () => void;
  dispose: () => void;
}

interface BeanOrbit {
  d: [number, number, number];
  r: number;
  p: number;
  z: number;
  e: [number, number, number];
  w: number;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Creates a sculpted 3D roasted coffee bean geometry with flat grooved belly
 * and organic S-curved center cleft instead of a plain stretched sphere.
 */
function createSculptedBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.14, 24, 16);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Elongate into authentic oval arabica bean proportions
    x *= 1.08;
    z *= 0.78;
    y *= 0.62;

    // Flatten bottom half slightly and carve organic S-curved cleft along top/belly crease
    if (y > 0) {
      const sCurve = Math.sin((x / 0.15) * 2.4) * 0.014;
      const distFromCrease = Math.abs(z - sCurve);
      const creaseMask = Math.exp(-Math.pow(distFromCrease / 0.017, 2));
      const endFade = Math.max(0, 1 - Math.pow(x / 0.145, 4));
      y -= creaseMask * endFade * 0.044;
    } else {
      y *= 0.72;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an immediate fallback latte-art texture while the real studio photo loads.
 */
function createFallbackLatteTexture(): THREE.CanvasTexture {
  const ct = document.createElement('canvas');
  ct.width = ct.height = 512;
  const ctx = ct.getContext('2d');
  if (ctx) {
    const rg = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    rg.addColorStop(0, '#c6884c');
    rg.addColorStop(0.7, '#6b3a1c');
    rg.addColorStop(1, '#2c1408');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 512, 512);

    const drawHeart = (scale: number, color: string) => {
      ctx.save();
      ctx.translate(256, 262);
      ctx.scale(scale, scale);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 70);
      ctx.bezierCurveTo(-130, -10, -90, -110, 0, -50);
      ctx.bezierCurveTo(90, -110, 130, -10, 0, 70);
      ctx.fill();
      ctx.restore();
    };
    const rings: Array<[number, string]> = [
      [1.45, '#f5e6cc'],
      [1.2, '#8b542c'],
      [0.98, '#f5e6cc'],
      [0.72, '#8b542c'],
      [0.5, '#f5e6cc'],
    ];
    rings.forEach(([k, c]) => drawHeart(k, c));
  }
  const tex = new THREE.CanvasTexture(ct);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates the authentic Cafe ETC circular emblem texture for the ceramic decal on the cup.
 */
function createCafeEtcCupDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;

    // Outer golden yellow ring & chalk-black medallion
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.fillStyle = '#F6A800';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1d1a17';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 200, 0, Math.PI * 2);
    ctx.fillStyle = '#1d1a17';
    ctx.fill();

    // Subtle cream dashed inner rim
    ctx.save();
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.arc(cx, cy, 184, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 244, 214, 0.25)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Crimson cursive "Cafe"
    ctx.save();
    ctx.translate(cx - 12, cy - 86);
    ctx.rotate((-10 * Math.PI) / 180);
    ctx.fillStyle = '#e23b45';
    ctx.font = '700 64px "Caveat Brush", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Cafe', 0, 0);
    ctx.restore();

    // Golden-yellow brush "ETC"
    ctx.save();
    ctx.translate(cx + 4, cy + 16);
    ctx.rotate((-11 * Math.PI) / 180);
    ctx.fillStyle = '#f7d560';
    ctx.font = '700 156px "Caveat Brush", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ETC', 0, 0);
    ctx.restore();

    // Three signature five-pointed stars (crimson, yellow, crimson)
    const drawStar = (sx: number, sy: number, r: number, color: string) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const aOuter = ((i * 72 - 90) * Math.PI) / 180;
        const aInner = (((i * 72 + 36) - 90) * Math.PI) / 180;
        const ox = Math.cos(aOuter) * r;
        const oy = Math.sin(aOuter) * r;
        const ix = Math.cos(aInner) * (r * 0.44);
        const iy = Math.sin(aInner) * (r * 0.44);
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    ctx.save();
    ctx.translate(cx + 8, cy + 124);
    ctx.rotate((-8 * Math.PI) / 180);
    drawStar(-62, 4, 19, '#e23b45');
    drawStar(0, -4, 24, '#f7d560');
    drawStar(62, 4, 19, '#e23b45');
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initHeroCoffeeScene(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  state: Hero3DState,
  reducedMotion: boolean,
  compactHero: MediaQueryList
): Hero3DController | null {
  try {
    const isSoftwareGl = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    /* Studio reflections: warm dome + overhead softboxes so glazed porcelain gleams */
    const envScene = new THREE.Scene();
    const gradCanvas = document.createElement('canvas');
    gradCanvas.width = 4;
    gradCanvas.height = 256;
    const g2 = gradCanvas.getContext('2d');
    if (g2) {
      const gr = g2.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#fff6dc');
      gr.addColorStop(0.5, '#f6b92e');
      gr.addColorStop(1, '#5a3414');
      g2.fillStyle = gr;
      g2.fillRect(0, 0, 4, 256);
    }
    const envDomeTex = new THREE.CanvasTexture(gradCanvas);
    envDomeTex.colorSpace = THREE.SRGBColorSpace;
    const envDomeGeo = new THREE.SphereGeometry(50, 32, 16);
    const envDomeMat = new THREE.MeshBasicMaterial({ map: envDomeTex, side: THREE.BackSide });
    envScene.add(new THREE.Mesh(envDomeGeo, envDomeMat));

    const envBoxGeos: THREE.BufferGeometry[] = [];
    const envBoxMats: THREE.Material[] = [];
    const softboxes: Array<[number, number, [number, number, number]]> = [
      [22, 12, [-20, 16, 14]],
      [8, 18, [24, 6, -6]],
      [30, 5, [0, 22, -10]],
    ];
    softboxes.forEach(([w, h, p]) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setScalar(6),
        side: THREE.DoubleSide,
      });
      envBoxGeos.push(geo);
      envBoxMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(p[0], p[1], p[2]);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    });

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = track(pmrem.fromScene(envScene, 0.02));
    scene.environment = envTarget.texture;
    pmrem.dispose();
    envDomeTex.dispose();
    envDomeGeo.dispose();
    envDomeMat.dispose();
    envBoxGeos.forEach((g) => g.dispose());
    envBoxMats.forEach((m) => m.dispose());

    /* Balanced warm studio lighting */
    const keyLight = new THREE.DirectionalLight(0xfff0d8, 1.75);
    keyLight.position.set(3, 5, 4);
    const rimLight = new THREE.DirectionalLight(0xffb040, 1.6);
    rimLight.position.set(-4, 2.5, -4);
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd08a20, 0.55);
    scene.add(keyLight, rimLight, hemiLight);

    /* Rig: root > tilt > spin > inner */
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    const inner = new THREE.Group();
    const vap = new THREE.Group();
    tilt.position.y = 0.7;
    inner.position.y = -0.7;
    vap.position.y = -0.7;
    tilt.add(spin, vap);
    spin.add(inner);
    root.add(tilt);
    scene.add(root);

    const lathe = (pts: Array<[number, number]>, mat: THREE.Material) => {
      const geo = track(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 72));
      return new THREE.Mesh(geo, mat);
    };

    /* Fine glazed cream porcelain cup & saucer */
    const china = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff7ea,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.055,
        side: THREE.DoubleSide,
        envMapIntensity: 0.85,
      })
    );

    inner.add(
      lathe(
        [
          [0, 0],
          [0.9, 0],
          [1.2, 0.02],
          [1.7, 0.1],
          [1.88, 0.2],
          [1.93, 0.25],
          [1.88, 0.26],
          [1.7, 0.17],
          [1.2, 0.08],
          [0.9, 0.07],
          [0, 0.07],
        ],
        china
      )
    );

    const cup = lathe(
      [
        [0, 0.02],
        [0.5, 0.02],
        [0.56, 0],
        [0.62, 0.04],
        [0.66, 0.16],
        [0.8, 0.55],
        [0.98, 1.05],
        [1.06, 1.3],
        [1.075, 1.345],
        [1.05, 1.37],
        [1.0, 1.365],
        [0.97, 1.335],
        [0.92, 1.28],
        [0.78, 0.95],
        [0.58, 0.3],
        [0.5, 0.2],
        [0, 0.18],
      ],
      china
    );
    cup.position.y = 0.05;
    inner.add(cup);

    const handleGeo = track(new THREE.TorusGeometry(0.36, 0.08, 20, 48, Math.PI));
    const handle = new THREE.Mesh(handleGeo, china);
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.9, 0.95, 0);
    inner.add(handle);

    /* Authentic Cafe ETC ceramic logo decal curving cleanly around the front of the cup */
    const decalTex = track(createCafeEtcCupDecalTexture());
    decalTex.anisotropy = maxAnisotropy;
    // Matches the outer wall taper from y=0.58 (r=0.81) to y=1.10 (r=0.995)
    const decalGeo = track(
      new THREE.CylinderGeometry(0.998, 0.818, 0.5, 36, 1, true, -0.32, 0.64)
    );
    const decalMat = track(
      new THREE.MeshPhysicalMaterial({
        map: decalTex,
        transparent: true,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const cupDecal = new THREE.Mesh(decalGeo, decalMat);
    cupDecal.position.y = 0.84;
    cupDecal.rotation.y = -0.58; // Faces camera cleanly at initial rotY=0.6
    inner.add(cupDecal);

    const cupDecalBack = new THREE.Mesh(decalGeo, decalMat);
    cupDecalBack.position.y = 0.84;
    cupDecalBack.rotation.y = -0.58 + Math.PI; // Opposing side stays branded during spin
    inner.add(cupDecalBack);

    /* Real photographic top-down latte-art espresso surface */
    const fallbackLatteTex = track(createFallbackLatteTexture());
    fallbackLatteTex.anisotropy = maxAnisotropy;

    const coffeeMat = track(
      new THREE.MeshPhysicalMaterial({
        map: fallbackLatteTex,
        roughness: 0.22,
        metalness: 0,
        clearcoat: 0.55,
        clearcoatRoughness: 0.14,
        envMapIntensity: 0.85,
      })
    );

    const coffeeGeo = track(new THREE.CircleGeometry(0.79, 72));
    const coffeeMesh = new THREE.Mesh(coffeeGeo, coffeeMat);
    coffeeMesh.rotation.x = -Math.PI / 2;
    coffeeMesh.position.y = 1.07;
    inner.add(coffeeMesh);

    /* Subtle dark crema meniscus ring hugging the inner porcelain wall */
    const meniscusGeo = track(new THREE.RingGeometry(0.76, 0.805, 64));
    const meniscusMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x3b1c0b,
        roughness: 0.35,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    const meniscus = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.y = 1.074;
    inner.add(meniscus);

    /* Soft radial contact shadow under saucer */
    const shdCanvas = document.createElement('canvas');
    shdCanvas.width = shdCanvas.height = 128;
    const s2 = shdCanvas.getContext('2d');
    if (s2) {
      const sg = s2.createRadialGradient(64, 64, 4, 64, 64, 64);
      sg.addColorStop(0, 'rgba(0,0,0,.55)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      s2.fillStyle = sg;
      s2.fillRect(0, 0, 128, 128);
    }
    const shdTex = track(new THREE.CanvasTexture(shdCanvas));
    const shdGeo = track(new THREE.PlaneGeometry(5.4, 5.4));
    const shdMat = track(
      new THREE.MeshBasicMaterial({ map: shdTex, transparent: true, depthWrite: false })
    );
    const shd = new THREE.Mesh(shdGeo, shdMat);
    shd.rotation.x = -Math.PI / 2;
    shd.position.y = -0.03;
    root.add(shd);

    /* Rising GPU steam particles (exact v7 shader) */
    const STEAM_COUNT = 110;
    const steamPos = new Float32Array(STEAM_COUNT * 3);
    const steamPhase = new Float32Array(STEAM_COUNT);
    const steamSpeed = new Float32Array(STEAM_COUNT);
    for (let i = 0; i < STEAM_COUNT; i++) {
      const a = Math.random() * 6.283;
      const r = Math.sqrt(Math.random()) * 0.5;
      steamPos.set([Math.cos(a) * r, 1.15, Math.sin(a) * r], i * 3);
      steamPhase[i] = Math.random();
      steamSpeed[i] = 0.8 + Math.random() * 0.4;
    }
    const steamGeo = track(new THREE.BufferGeometry());
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    steamGeo.setAttribute('a', new THREE.BufferAttribute(steamPhase, 1));
    steamGeo.setAttribute('s', new THREE.BufferAttribute(steamSpeed, 1));

    const steamMat = track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          t: { value: 0 },
          f: { value: 0 },
          px: { value: renderer.getPixelRatio() },
        },
        vertexShader: `
          attribute float a;
          attribute float s;
          uniform float t, px;
          varying float v;
          void main() {
            float k = fract(t * 0.12 * s + a);
            vec3 p = position;
            p.y += k * 2.4;
            p.x += sin(k * 6.0 + a * 40.0) * 0.25 * k;
            p.z += cos(k * 5.0 + a * 30.0) * 0.2 * k;
            v = sin(k * 3.1416);
            vec4 m = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (260.0 + k * 420.0) * s * px / -m.z;
            gl_Position = projectionMatrix * m;
          }
        `,
        fragmentShader: `
          uniform float f;
          varying float v;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            gl_FragColor = vec4(1.0, 0.97, 0.9, smoothstep(0.5, 0.0, d) * v * 0.13 * f);
          }
        `,
      })
    );
    vap.add(new THREE.Points(steamGeo, steamMat));

    /* 46 instanced sculpted 3D roasted coffee beans textured with real arabica macro photo */
    const beanGeo = track(createSculptedBeanGeometry());
    const beanMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.36,
        metalness: 0.02,
        clearcoat: 0.28,
        clearcoatRoughness: 0.42,
        envMapIntensity: 0.65,
      })
    );

    const BEAN_COUNT = 46;
    const beanMesh = new THREE.InstancedMesh(beanGeo, beanMat, BEAN_COUNT);
    beanMesh.frustumCulled = false;

    const beanTints = [0x9e7152, 0x855a3e, 0xb2815d, 0x734a31, 0x926547];
    const tmpColor = new THREE.Color();
    for (let i = 0; i < BEAN_COUNT; i++) {
      tmpColor.setHex(beanTints[i % beanTints.length]);
      beanMesh.setColorAt(i, tmpColor);
    }
    if (beanMesh.instanceColor) beanMesh.instanceColor.needsUpdate = true;

    const beanGroup = new THREE.Group();
    beanGroup.add(beanMesh);
    scene.add(beanGroup);

    const beans: BeanOrbit[] = Array.from({ length: BEAN_COUNT }, () => {
      const u = Math.random() * 2 - 1;
      const a = Math.random() * 6.283;
      const q = Math.sqrt(1 - u * u);
      return {
        d: [q * Math.cos(a), u * 0.7, q * Math.sin(a)],
        r: 2.3 + Math.random() * 1.8,
        p: Math.random() * 6.28,
        z: 0.7 + Math.random() * 0.7,
        e: [Math.random() * 6, Math.random() * 6, Math.random() * 6],
        w: (Math.random() - 0.5) * 1.2,
      };
    });

    /* Reusable dummy transform for zero-GC render loop */
    const dummy = new THREE.Object3D();

    /* Layout, pointer & visibility tracking (declared before draw & resize) */
    let disposed = false;
    let needsRender = true;
    let layout = computeHero3DLayout(stage.clientWidth, stage.clientHeight, compactHero.matches);
    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;
    let visible = true;
    let rendered = false;

    const draw = () => {
      if (disposed) return;
      const t = gsap.ticker.time;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;

      camera.position.set(0, 1.1, state.camZ);
      camera.lookAt(0, 0.5, 0);

      const pose = computeHero3DRigPose(state, layout, t, mx, my);
      root.position.set(pose.rootX, pose.rootY, 0);
      root.scale.setScalar(pose.rootScale);
      tilt.rotation.set(pose.tiltX, 0, pose.tiltZ);
      spin.rotation.y = pose.spinY;
      shdMat.opacity = pose.shadowOpacity;

      steamMat.uniforms.t.value = t;
      steamMat.uniforms.f.value = pose.steamFactor;

      beanGroup.position.set(pose.rootX, layout.y, 0);
      beanGroup.scale.setScalar(pose.beansScale);

      for (let i = 0; i < BEAN_COUNT; i++) {
        const b = beans[i];
        const k = b.r * (1 + 1.7 * state.burst);
        dummy.position.set(
          b.d[0] * k + Math.sin(t * 0.5 + b.p) * 0.2,
          0.8 + b.d[1] * k * 0.8 + Math.cos(t * 0.6 + b.p) * 0.2,
          b.d[2] * k * 0.8
        );
        dummy.rotation.set(b.e[0] + t * b.w, b.e[1] + t * b.w * 0.7, b.e[2]);
        dummy.scale.setScalar(b.z * state.bs);
        dummy.updateMatrix();
        beanMesh.setMatrixAt(i, dummy.matrix);
      }
      beanMesh.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
      if (!rendered) {
        stage.classList.add('has-coffee-scene');
        rendered = true;
      }
      needsRender = false;
    };

    const triggerRender = () => {
      needsRender = true;
      if (reducedMotion) {
        draw();
      }
    };

    /* Load real studio photographs for latte art & roasted coffee beans */
    const texLoader = new THREE.TextureLoader();

    texLoader.load(REAL_ASSETS.latteArtTopdown, (photoTex) => {
      if (disposed) {
        photoTex.dispose();
        return;
      }
      track(photoTex);
      photoTex.colorSpace = THREE.SRGBColorSpace;
      photoTex.anisotropy = maxAnisotropy;
      // Crop 4% inset so circular UVs stay 100% inside espresso crema
      photoTex.repeat.set(0.92, 0.92);
      photoTex.offset.set(0.04, 0.04);
      photoTex.center.set(0.5, 0.5);
      photoTex.rotation = -Math.PI / 2; // Orient heart upright when tilted to top view
      photoTex.needsUpdate = true;

      coffeeMat.map = photoTex;
      coffeeMat.bumpMap = photoTex;
      coffeeMat.bumpScale = 0.008;
      coffeeMat.needsUpdate = true;
      triggerRender();
    });

    texLoader.load(REAL_ASSETS.roastedBeanTex, (beanPhotoTex) => {
      if (disposed) {
        beanPhotoTex.dispose();
        return;
      }
      track(beanPhotoTex);
      beanPhotoTex.colorSpace = THREE.SRGBColorSpace;
      beanPhotoTex.wrapS = THREE.RepeatWrapping;
      beanPhotoTex.wrapT = THREE.RepeatWrapping;
      beanPhotoTex.anisotropy = maxAnisotropy;
      beanPhotoTex.needsUpdate = true;

      beanMat.map = beanPhotoTex;
      beanMat.bumpMap = beanPhotoTex;
      beanMat.bumpScale = 0.014;
      beanMat.needsUpdate = true;
      triggerRender();
    });

    const onPointerMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove);

    const resize = () => {
      const w = Math.max(1, stage.clientWidth);
      const h = Math.max(1, stage.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      layout = computeHero3DLayout(w, h, compactHero.matches);
      steamMat.uniforms.px.value = renderer.getPixelRatio();
      needsRender = true;
      if (reducedMotion) draw();
    };
    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(stage);
    compactHero.addEventListener('change', resize);
    resize();

    const visObs = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    visObs.observe(stage);

    /* Paced software-WebGL loop vs native GPU rAF loop */
    let swTimer = 0;
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (st === gl.UNSIGNALED) {
            swTimer = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            swTimer = window.setTimeout(cb, 80);
          }
        };
        swTimer = window.setTimeout(poll, 5);
      } else {
        swTimer = window.setTimeout(cb, 90);
      }
    };

    const swTick = () => {
      if (disposed) return;
      if (visible || needsRender) {
        draw();
        afterDraw(swTick);
      } else {
        swTimer = window.setTimeout(swTick, 120);
      }
    };

    const onGpuTick = () => {
      if (visible) draw();
    };

    if (!reducedMotion) {
      if (isSoftwareGl) {
        draw();
        afterDraw(swTick);
      } else {
        renderer.compile(scene, camera);
        gsap.ticker.add(onGpuTick);
      }
    } else {
      draw();
    }

    return {
      draw,
      requestRender: triggerRender,
      dispose: () => {
        disposed = true;
        window.clearTimeout(swTimer);
        gsap.ticker.remove(onGpuTick);
        window.removeEventListener('pointermove', onPointerMove);
        compactHero.removeEventListener('change', resize);
        resizeObs.disconnect();
        visObs.disconnect();
        stage.classList.remove('has-coffee-scene');
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
      },
    };
  } catch (err) {
    console.warn('3D hero unavailable', err);
    return null;
  }
}
