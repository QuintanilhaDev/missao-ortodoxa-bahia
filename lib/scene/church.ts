import * as THREE from 'three';
import gsap from 'gsap';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { AREAS, type AreaId, type DestId } from '../data';
import * as T from './textures';
import { FOG, flameMaterial, floorShader, frescoMaterial, hazeMaterial, mosaicMaterial, type SceneLights } from './shaders';

export type Place = DestId | 'hero';

export interface Anchor { id: AreaId; x: number; y: number; visible: boolean }

export interface ChurchOptions {
  canvas: HTMLCanvasElement;
  fast?: boolean;
  reducedMotion?: boolean;
  onProgress?: (p: number) => void;
  onFrame?: (anchors: Anchor[], speed: number) => void;
}

export interface ChurchHandle {
  ready: Promise<void>;
  playIntro: (skip?: boolean) => Promise<void>;
  skipIntro: () => void;
  travelTo: (place: Place) => Promise<void>;
  setHover: (id: AreaId | null) => void;
  setLogoHover: (on: boolean) => void;
  setPointer: (nx: number, ny: number) => void;
  debug: () => Record<string, unknown>;
  dispose: () => void;
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---- medidas da igreja ----
const Z0 = -11; // plano do arco triunfal
const AP_A = 5.0; // meia largura da abside
const AP_B = 2.5; // profundidade da abside
const WALL_H = 6.7; // altura da parede curva, onde nasce a concha
const NAVE_X = 5.7; // linha das colunas
const AISLE_X = 10.2; // paredes externas
const CEIL_Y = 13.2;
const DOME_Z = -1;
const DOME_R = 4.0;
const COL_Z = [-7, -3, 1, 5, 9, 13];
const PAINT_ASPECT = 2200 / 1184;
const PAINT_ARC = 9.3; // largura da pintura medida sobre a parede curva
const PAINT_H = PAINT_ARC / PAINT_ASPECT;
const PAINT_Y0 = 1.35;

interface Station { pos: THREE.Vector3; look: THREE.Vector3; fov: number; shift: number; side: 'L' | 'R' | 'C' }

// shift: fração da largura que a cena desliza para abrir espaço ao painel (positivo = cena à esquerda)
const STATIONS: Record<Place, Station> = {
  hero: { pos: V(0, 2.9, -1.6), look: V(0, 3.75, -13.2), fov: 42, shift: 0, side: 'C' },
  catequese: { pos: V(-6.3, 1.85, -3.4), look: V(-7.9, 1.6, -9.8), fov: 46, shift: 0.2, side: 'L' },
  cronograma: { pos: V(-5.5, 2.8, 6.2), look: V(-10.1, 3.4, 3.0), fov: 46, shift: 0.2, side: 'L' },
  base: { pos: V(0, 5.4, 4.6), look: V(0, 0, -1.2), fov: 44, shift: 0.2, side: 'C' },
  coro: { pos: V(6.3, 1.85, -3.4), look: V(7.9, 1.6, -9.8), fov: 46, shift: -0.2, side: 'R' },
  mesa: { pos: V(5.2, 2.5, 6.9), look: V(8.1, 1.0, 3.1), fov: 46, shift: -0.2, side: 'R' },
};

const HALO_UV: [number, number][] = [
  [0.1275, 0.4015], [0.336, 0.5186], [0.503, 0.3206], [0.707, 0.55], [0.88, 0.4526],
];

export function createChurch(opts: ChurchOptions): ChurchHandle {
  const { canvas } = opts;
  const speedK = opts.fast ? 0.12 : opts.reducedMotion ? 0.3 : 1;
  const calm = !!opts.reducedMotion;
  const noFx = typeof location !== 'undefined' && location.search.includes('semfx=1');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = FOG.color;
  scene.fog = new THREE.FogExp2(FOG.color.getHex(), FOG.density);

  const camera = new THREE.PerspectiveCamera(42, 1.6, 0.1, 90);
  const lookTarget = STATIONS.hero.look.clone();
  const basePos = V(0, 1.7, 17);
  camera.position.copy(basePos);

  const disposables: { dispose: () => void }[] = [];
  const track = <X extends { dispose: () => void }>(x: X) => {
    disposables.push(x);
    return x;
  };
  const timed: THREE.ShaderMaterial[] = [];

  // luzes compartilhadas pelos materiais próprios (posição + intensidade)
  const lights: SceneLights = {
    uL0: { value: new THREE.Vector4(0, 2.2, Z0 - 0.4, 6.5) }, // velas do altar
    uL1: { value: new THREE.Vector4(5.5, 10.5, Z0 + 1.5, 11) }, // feixe do alto, à direita
    uL2: { value: new THREE.Vector4(0, 7.2, DOME_Z, 12) }, // lustre
    uFlick: { value: 1 },
  };

  // ---------- materiais ----------
  const texCol = track(T.verdeAntico());
  const texWall = track(T.frescoWall());
  const texWall2 = track(T.frescoWall('#2c1410', '#123053'));
  const texCeil = track(T.starCeiling());
  const texDome = track(T.domeTexture());
  const texGlow = track(T.glow());
  const texFlame = track(T.flame());
  const texDust = track(T.dustSprite());
  const texShelf = track(T.bookshelf());
  const texPages = track(T.bookPages());
  const texCloth = track(T.cloth());

  const std = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));
  const mCol = std({ map: texCol, roughness: 0.28, metalness: 0.2, color: 0x7a7a7a });
  const mGoldTrim = std({ color: 0xa87a28, emissive: 0x4a2c04, emissiveIntensity: 0.3, roughness: 0.38, metalness: 0.7 });
  const mWall = std({ map: texWall, roughness: 0.92, color: 0x8f8377 });
  const mWall2 = std({ map: texWall2, roughness: 0.92, color: 0x8f8377 });
  const mStone = std({ color: 0x3a2a1e, roughness: 0.8 });
  const mCeil = std({ map: texCeil, roughness: 0.95, side: THREE.DoubleSide, color: 0x9a9a9a });
  const mWood = std({ color: 0x3d2212, roughness: 0.65 });
  const mBrass = std({ color: 0xc9983a, emissive: 0x4a2f06, emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.7 });
  const mWax = std({ color: 0xcdbd98, emissive: 0xb07a34, emissiveIntensity: 0.1, roughness: 0.75 });
  const mWindow = track(new THREE.MeshBasicMaterial({ color: 0xb8935a }));
  const mosaic = (o: Parameters<typeof mosaicMaterial>[1]) => {
    const m = track(mosaicMaterial(lights, o));
    timed.push(m);
    return m;
  };
  const mGoldMosaic = mosaic({ tiles: [230, 110], a: 0x7a4f0c, b: 0xf0be4a, mode: 1 });
  const mGoldBand = mosaic({ tiles: [220, 7], a: 0x8a5a0e, b: 0xf5c85a, mode: 2, gain: 1.25 });

  const geos: THREE.BufferGeometry[] = [];
  const G = <X extends THREE.BufferGeometry>(g: X) => {
    geos.push(g);
    return g;
  };
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // ---------- abside elíptica ----------
  // Tabela de comprimento de arco: u (0 = esquerda, 1 = direita) → ângulo t da elipse.
  const NT = 256;
  const tOf: number[] = [];
  const sOf: number[] = [0];
  for (let i = 0; i <= NT; i++) tOf.push(Math.PI * (1 - i / NT));
  for (let i = 1; i <= NT; i++) {
    const dx = AP_A * (Math.cos(tOf[i]) - Math.cos(tOf[i - 1]));
    const dz = AP_B * (Math.sin(tOf[i]) - Math.sin(tOf[i - 1]));
    sOf.push(sOf[i - 1] + Math.hypot(dx, dz));
  }
  const ARC = sOf[NT];
  const tAtU = (u: number) => {
    const s = THREE.MathUtils.clamp(u, 0, 1) * ARC;
    let lo = 0;
    let hi = NT;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (sOf[mid] < s) lo = mid;
      else hi = mid;
    }
    const k = (s - sOf[lo]) / Math.max(1e-6, sOf[hi] - sOf[lo]);
    return tOf[lo] + (tOf[hi] - tOf[lo]) * k;
  };
  const wallPoint = (u: number, y: number, inset = 0, out = V(0, 0, 0)) => {
    const t = tAtU(u);
    return out.set((AP_A - inset) * Math.cos(t), y, Z0 - (AP_B - inset) * Math.sin(t));
  };
  const apseStrip = (y0: number, y1: number, inset: number, segs = 96) => {
    const pos: number[] = [];
    const nor: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    const p = V(0, 0, 0);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const t = tAtU(u);
      const n = V(-Math.cos(t) / AP_A, 0, Math.sin(t) / AP_B).normalize();
      for (let j = 0; j <= 1; j++) {
        wallPoint(u, j ? y1 : y0, inset, p);
        pos.push(p.x, p.y, p.z);
        nor.push(n.x, n.y, n.z);
        uv.push(u, (j ? y1 : y0) / WALL_H);
      }
      if (i < segs) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return G(g);
  };

  // a pintura ocupa o centro da parede
  const PU0 = 0.5 - PAINT_ARC / ARC / 2;
  const PU1 = 0.5 + PAINT_ARC / ARC / 2;
  const PV0 = PAINT_Y0 / WALL_H;
  const PV1 = (PAINT_Y0 + PAINT_H) / WALL_H;
  const fresco = track(frescoMaterial(lights, new THREE.Vector4(PU0, PV0, PU1, PV1), ARC, WALL_H));
  timed.push(fresco);
  add(apseStrip(0, WALL_H, 0), fresco);
  const paintPoint = (u: number, v: number, out = V(0, 0, 0)) => wallPoint(PU0 + (PU1 - PU0) * u, PAINT_Y0 + PAINT_H * (1 - v), 0.06, out);

  // faixas de mosaico: rodapé e cornija
  add(apseStrip(WALL_H - 0.42, WALL_H, 0.03), mGoldBand);
  add(apseStrip(0.85, 1.12, 0.03), mGoldBand);
  // concha da abside
  const conch = add(G(new THREE.SphereGeometry(1, 64, 32, Math.PI, Math.PI, 0, Math.PI / 2)), mGoldMosaic, 0, WALL_H, Z0);
  conch.scale.set(AP_A, AP_A, AP_B);

  // parede do arco triunfal
  const front = new THREE.Shape();
  front.moveTo(-AISLE_X, 0);
  front.lineTo(-AP_A, 0);
  front.lineTo(-AP_A, WALL_H);
  front.absarc(0, WALL_H, AP_A, Math.PI, 0, true);
  front.lineTo(AP_A, 0);
  front.lineTo(AISLE_X, 0);
  front.lineTo(AISLE_X, CEIL_Y);
  front.lineTo(-AISLE_X, CEIL_Y);
  front.closePath();
  const frontGeo = G(new THREE.ShapeGeometry(front, 48));
  {
    const p = frontGeo.attributes.position;
    const uv = frontGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 7, p.getY(i) / CEIL_Y);
  }
  add(frontGeo, mWall2, 0, 0, Z0);
  // arquivolta dourada
  const ring = new THREE.Shape();
  ring.absarc(0, 0, AP_A + 0.62, Math.PI, 0, true);
  ring.absarc(0, 0, AP_A, 0, Math.PI, false);
  const ringGeo = G(new THREE.ExtrudeGeometry(ring, { depth: 0.22, bevelEnabled: false, curveSegments: 64 }));
  {
    // UV ao longo do arco, para o mosaico acompanhar a curva
    const p = ringGeo.attributes.position;
    const uv = ringGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getY(i), p.getX(i));
      uv.setXY(i, a / Math.PI, (Math.hypot(p.getX(i), p.getY(i)) - AP_A) / 0.62);
    }
  }
  add(ringGeo, mosaic({ tiles: [200, 8], a: 0x8a5a0e, b: 0xf5c85a, mode: 2, side: THREE.DoubleSide, gain: 1.3 }), 0, WALL_H, Z0);
  // colunas do arco
  const bigCol = G(new THREE.CylinderGeometry(0.34, 0.38, WALL_H - 1.1, 28));
  const bigBase = G(new THREE.BoxGeometry(1.0, 0.6, 1.0));
  const bigCap = G(new THREE.CylinderGeometry(0.62, 0.4, 0.46, 4));
  for (const sx of [-1, 1]) {
    const x = sx * (AP_A + 0.3);
    add(bigBase, mStone, x, 0.3, Z0 + 0.45);
    add(bigCol, mCol, x, 0.6 + (WALL_H - 1.1) / 2, Z0 + 0.45);
    add(bigCap, mStone, x, WALL_H - 0.25, Z0 + 0.45).rotation.y = Math.PI / 4;
  }

  // altar com toalha e cruz
  {
    const g = new THREE.Group();
    g.position.set(0, 0, Z0 - 0.75);
    scene.add(g);
    add(G(new THREE.BoxGeometry(2.3, 1.02, 1.05)), std({ color: 0x4a0c10, roughness: 0.9, emissive: 0x1a0406, emissiveIntensity: 0.4 }), 0, 0.51, 0, g);
    add(G(new THREE.BoxGeometry(2.36, 0.05, 1.11)), mGoldTrim, 0, 1.04, 0, g);
    add(G(new THREE.PlaneGeometry(0.9, 0.9)), std({ map: texCloth, roughness: 0.9, color: 0x8a8a8a }), 0, 0.52, 0.53, g);
  }

  // ---------- nave ----------
  const sideGeo = G(new THREE.PlaneGeometry(31, 7.6));
  add(sideGeo, mWall, -AISLE_X, 3.8, 4.5).rotation.y = Math.PI / 2;
  add(sideGeo, mWall, AISLE_X, 3.8, 4.5).rotation.y = -Math.PI / 2;
  add(G(new THREE.PlaneGeometry(AISLE_X * 2, CEIL_Y)), mWall2, 0, CEIL_Y / 2, 20).rotation.y = Math.PI;
  add(G(new THREE.PlaneGeometry(2.6, 4.6)), track(new THREE.MeshBasicMaterial({ color: 0x2a3b63 })), 0, 2.3, 19.95).rotation.y = Math.PI;

  const colGeo = G(new THREE.CylinderGeometry(0.4, 0.44, 4.5, 28));
  const baseGeo = G(new THREE.BoxGeometry(1.05, 0.5, 1.05));
  const capGeo = G(new THREE.CylinderGeometry(0.74, 0.46, 0.42, 4));
  const abacusGeo = G(new THREE.BoxGeometry(1.34, 0.16, 1.34));
  const archShape = new THREE.Shape();
  archShape.moveTo(-2, 0);
  archShape.lineTo(-1.5, 0);
  archShape.absarc(0, 0, 1.5, Math.PI, 0, true);
  archShape.lineTo(2, 0);
  archShape.lineTo(2, 2.0);
  archShape.lineTo(-2, 2.0);
  archShape.closePath();
  const archGeo = G(new THREE.ExtrudeGeometry(archShape, { depth: 0.8, bevelEnabled: false, curveSegments: 28 }));
  const archRing = G(new THREE.TorusGeometry(1.5, 0.06, 8, 36, Math.PI));
  const clerGeo = G(new THREE.PlaneGeometry(31, CEIL_Y - 7.6));
  const winGeo = G(new THREE.PlaneGeometry(0.8, 2.3));
  const bays: number[] = [];
  for (let i = 0; i < COL_Z.length - 1; i++) bays.push((COL_Z[i] + COL_Z[i + 1]) / 2);
  for (const sx of [-1, 1]) {
    const x = sx * NAVE_X;
    for (const z of COL_Z) {
      add(baseGeo, mStone, x, 0.25, z);
      add(colGeo, mCol, x, 2.75, z);
      add(capGeo, mStone, x, 5.2, z).rotation.y = Math.PI / 4;
      add(abacusGeo, mStone, x, 5.5, z);
    }
    for (const zc of bays) {
      add(archGeo, mWall2, x + 0.4, 5.58, zc).rotation.y = Math.PI / 2;
      add(archRing, mGoldTrim, x - sx * 0.42, 5.58, zc).rotation.y = Math.PI / 2;
    }
    add(G(new THREE.BoxGeometry(0.8, 2.0, 4.0)), mWall2, x, 6.58, -9.0);
    add(G(new THREE.BoxGeometry(0.8, 2.0, 7.0)), mWall2, x, 6.58, 16.5);
    add(clerGeo, mWall, x - sx * 0.01, 7.6 + (CEIL_Y - 7.6) / 2, 4.5).rotation.y = -sx * (Math.PI / 2);
    for (const zc of bays) add(winGeo, mWindow, x - sx * 0.03, 10.6, zc).rotation.y = -sx * (Math.PI / 2);
    add(G(new THREE.PlaneGeometry(AISLE_X - NAVE_X, 31)), mCeil, (sx * (NAVE_X + AISLE_X)) / 2, 7.58, 4.5).rotation.x = Math.PI / 2;
  }

  // teto com abertura para a cúpula
  const ceilShape = new THREE.Shape();
  ceilShape.moveTo(-NAVE_X, Z0);
  ceilShape.lineTo(NAVE_X, Z0);
  ceilShape.lineTo(NAVE_X, 20);
  ceilShape.lineTo(-NAVE_X, 20);
  ceilShape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, DOME_Z, DOME_R, 0, Math.PI * 2, true);
  ceilShape.holes.push(hole);
  add(G(new THREE.ShapeGeometry(ceilShape, 48)), mCeil, 0, CEIL_Y, 0).rotation.x = Math.PI / 2;
  add(G(new THREE.CylinderGeometry(DOME_R, DOME_R, 2.4, 48, 1, true)), std({ map: texWall2, roughness: 0.9, side: THREE.BackSide }), 0, CEIL_Y + 1.2, DOME_Z);
  const domeMat = std({ map: texDome, emissive: 0xffffff, emissiveMap: texDome, emissiveIntensity: 0.3, roughness: 0.6, side: THREE.BackSide });
  const domeGeo = G(new THREE.SphereGeometry(DOME_R, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2));
  {
    const p = domeGeo.attributes.position;
    const uv = domeGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const d = Math.acos(THREE.MathUtils.clamp(p.getY(i) / DOME_R, 0, 1)) / (Math.PI / 2);
      const a = Math.atan2(p.getZ(i), p.getX(i));
      uv.setXY(i, 0.5 + Math.cos(a) * d * 0.5, 0.5 + Math.sin(a) * d * 0.5);
    }
  }
  const dome = add(domeGeo, domeMat, 0, CEIL_Y + 2.4, DOME_Z);
  add(G(new THREE.TorusGeometry(DOME_R, 0.12, 8, 64)), mGoldTrim, 0, CEIL_Y + 0.02, DOME_Z).rotation.x = Math.PI / 2;
  const drumWinGeo = G(new THREE.PlaneGeometry(0.6, 1.5));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    add(drumWinGeo, mWindow, Math.cos(a) * (DOME_R - 0.04), CEIL_Y + 1.25, DOME_Z + Math.sin(a) * (DOME_R - 0.04)).lookAt(0, CEIL_Y + 1.25, DOME_Z);
  }

  // ---------- piso polido com reflexo ----------
  const floor = new Reflector(G(new THREE.PlaneGeometry(AISLE_X * 2, 36)), { clipBias: 0.003, textureWidth: 768, textureHeight: 512, shader: floorShader });
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 2.6);
  scene.add(floor);
  const floorU = (floor.material as THREE.ShaderMaterial).uniforms;
  floorU.uL0.value = lights.uL0.value;
  floorU.uL2.value = lights.uL2.value;
  floorU.uL1.value = new THREE.Vector4(-7.4, 1.6, Z0 + 1.2, 5);
  floorU.uL3.value = new THREE.Vector4(7.4, 1.6, Z0 + 1.2, 5);
  disposables.push({ dispose: () => floor.dispose() });

  // ---------- chamas ----------
  const fPos: number[] = [];
  const fSeed: number[] = [];
  const fSize: number[] = [];
  const candleGeo = G(new THREE.CylinderGeometry(0.02, 0.024, 1, 7));
  const candleMx: THREE.Matrix4[] = [];
  const staticCandle = (x: number, y: number, z: number, h: number, size = 0.17) => {
    candleMx.push(new THREE.Matrix4().compose(V(x, y + h / 2, z), new THREE.Quaternion(), V(1, h, 1)));
    fPos.push(x, y + h + size * 0.42, z);
    fSeed.push(Math.random());
    fSize.push(size);
  };
  const glowMat = track(new THREE.SpriteMaterial({ map: texGlow, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const addGlow = (parent: THREE.Object3D, x: number, y: number, z: number, s: number) => {
    const g = new THREE.Sprite(glowMat);
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    parent.add(g);
    return g;
  };
  // sprites para chamas que se movem (lâmpadas e lustre)
  const flameSpriteMat = track(new THREE.SpriteMaterial({ map: texFlame, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const movingFlames: { s: THREE.Sprite; seed: number; size: number }[] = [];
  const addFlame = (parent: THREE.Object3D, x: number, y: number, z: number, size = 0.15) => {
    const s = new THREE.Sprite(flameSpriteMat);
    s.position.set(x, y, z);
    s.scale.set(size * 0.5, size, 1);
    parent.add(s);
    movingFlames.push({ s, seed: Math.random() * 100, size });
  };

  // manuais: bandeja de areia com velas finas
  const standGeo = G(new THREE.CylinderGeometry(0.03, 0.06, 1.2, 10));
  const footGeo = G(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 20));
  const trayGeo = G(new THREE.CylinderGeometry(0.44, 0.28, 0.09, 24));
  const candleStand = (x: number, z: number, n = 11, scale = 1) => {
    add(standGeo, mBrass, x, 0.6 * scale, z).scale.setScalar(scale);
    add(footGeo, mBrass, x, 0.025, z);
    add(trayGeo, mBrass, x, 1.24 * scale, z).scale.setScalar(scale);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const r = (i === 0 ? 0 : 0.1 + Math.sqrt(i / n) * 0.27) * scale;
      staticCandle(x + Math.cos(a) * r, 1.28 * scale, z + Math.sin(a) * r, 0.16 + ((i * 7) % 5) * 0.06);
    }
    addGlow(scene, x, 1.6 * scale, z, 2.0);
  };
  candleStand(-3.7, Z0 + 1.5, 13);
  candleStand(3.7, Z0 + 1.5, 13);
  candleStand(-3.2, 15.5, 9);
  candleStand(3.2, 15.5, 9);
  // estantes de velas votivas em degraus, dos dois lados do arco
  const tierGeo = G(new THREE.BoxGeometry(2.3, 0.05, 0.26));
  const rackGeo = G(new THREE.BoxGeometry(2.3, 0.55, 1.1));
  for (const sx of [-1, 1]) {
    for (let tier = 0; tier < 4; tier++) {
      const y = 0.55 + tier * 0.28;
      const z = Z0 + 1.35 - tier * 0.26;
      add(tierGeo, mBrass, sx * 7.6, y, z);
      for (let i = 0; i < 11; i++) staticCandle(sx * 7.6 - 1.05 + i * 0.21, y + 0.03, z + ((i * 13) % 5) * 0.012, 0.1 + ((i * 5 + tier * 3) % 6) * 0.03, 0.14);
    }
    add(rackGeo, mWood, sx * 7.6, 0.275, Z0 + 0.95);
    addGlow(scene, sx * 7.6, 1.6, Z0 + 1.2, 4.2);
  }
  // castiçais e cruz do altar
  const stickGeo = G(new THREE.CylinderGeometry(0.03, 0.09, 0.42, 10));
  for (const sx of [-1, 1]) {
    add(stickGeo, mBrass, sx * 0.82, 1.27, Z0 - 0.75);
    staticCandle(sx * 0.82, 1.48, Z0 - 0.75, 0.44, 0.2);
    addGlow(scene, sx * 0.82, 2.0, Z0 - 0.75, 1.7);
  }
  add(G(new THREE.BoxGeometry(0.05, 0.62, 0.04)), mBrass, 0, 1.4, Z0 - 0.95);
  add(G(new THREE.BoxGeometry(0.34, 0.05, 0.04)), mBrass, 0, 1.52, Z0 - 0.95);

  // lâmpadas pendentes: balançam quando a câmera passa
  interface Lamp { pivot: THREE.Group; ax: number; az: number; vx: number; vz: number; world: THREE.Vector3 }
  const lamps: Lamp[] = [];
  const chainGeo = G(new THREE.CylinderGeometry(0.007, 0.007, 1, 5));
  const lampGeo = G(new THREE.SphereGeometry(0.12, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62));
  const lampRing = G(new THREE.TorusGeometry(0.12, 0.013, 6, 20));
  const lampGlass = track(new THREE.MeshStandardMaterial({ color: 0x7a0e12, emissive: 0xff3b1f, emissiveIntensity: 0.7, roughness: 0.25, transparent: true, opacity: 0.92 }));
  const lampGlowMat = track(new THREE.SpriteMaterial({ map: texGlow, color: 0xff6a3a, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const hangLamp = (x: number, top: number, z: number, len: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, top, z);
    scene.add(pivot);
    add(chainGeo, mBrass, 0, -len / 2, 0, pivot).scale.y = len;
    add(lampGeo, lampGlass, 0, -len - 0.02, 0, pivot).rotation.x = Math.PI;
    add(lampRing, mBrass, 0, -len - 0.02, 0, pivot).rotation.x = Math.PI / 2;
    addFlame(pivot, 0, -len + 0.06, 0, 0.1);
    const g = new THREE.Sprite(lampGlowMat);
    g.position.set(0, -len, 0);
    g.scale.setScalar(0.85);
    pivot.add(g);
    lamps.push({ pivot, ax: 0, az: 0, vx: 0, vz: 0, world: V(x, top - len, z) });
  };
  for (const sx of [-1, 1]) for (const zc of bays) hangLamp(sx * NAVE_X, 7.0, zc, 2.3);
  // lâmpadas dos dois lados do arco triunfal
  for (const sx of [-1, 1]) {
    hangLamp(sx * 6.35, 9.4, Z0 + 0.9, 4.6);
    hangLamp(sx * 7.3, 9.4, Z0 + 1.3, 5.5);
    hangLamp(sx * 8.4, 9.4, Z0 + 0.9, 4.9);
  }

  // polyeleos sob a cúpula
  const chand = new THREE.Group();
  chand.position.set(0, CEIL_Y + 2.2, DOME_Z);
  scene.add(chand);
  const CH_LEN = 8.2;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const c = add(chainGeo, mBrass, Math.cos(a) * 0.85, -CH_LEN / 2, Math.sin(a) * 0.85, chand);
    c.scale.y = CH_LEN;
    c.rotation.z = Math.cos(a) * -0.2;
    c.rotation.x = Math.sin(a) * 0.2;
  }
  add(G(new THREE.TorusGeometry(1.75, 0.07, 10, 64)), mBrass, 0, -CH_LEN, 0, chand).rotation.x = Math.PI / 2;
  add(G(new THREE.TorusGeometry(1.05, 0.045, 8, 48)), mBrass, 0, -CH_LEN - 0.55, 0, chand).rotation.x = Math.PI / 2;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    add(candleGeo, mWax, Math.cos(a) * 1.75, -CH_LEN + 0.16, Math.sin(a) * 1.75, chand).scale.y = 0.22;
    addFlame(chand, Math.cos(a) * 1.75, -CH_LEN + 0.34, Math.sin(a) * 1.75, 0.16);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    add(candleGeo, mWax, Math.cos(a) * 1.05, -CH_LEN - 0.41, Math.sin(a) * 1.05, chand).scale.y = 0.18;
    addFlame(chand, Math.cos(a) * 1.05, -CH_LEN - 0.25, Math.sin(a) * 1.05, 0.14);
  }
  addGlow(chand, 0, -CH_LEN - 0.1, 0, 6);
  const chandLight = new THREE.PointLight(0xffb86a, 55, 30, 1.7);
  chandLight.position.set(0, -CH_LEN - 0.3, 0);
  chand.add(chandLight);
  let chandA = 0;
  let chandV = 0;

  // ---------- estações ----------
  const stationLights: Partial<Record<Place, THREE.PointLight>> = {};
  const stationLight = (id: Place, x: number, y: number, z: number, color: number, intensity: number) => {
    const l = new THREE.PointLight(color, intensity, 12, 1.8);
    l.position.set(x, y, z);
    l.userData.base = intensity;
    scene.add(l);
    stationLights[id] = l;
  };

  // Catequese: analógio com o livro aberto, diante da biblioteca
  {
    const g = new THREE.Group();
    g.position.set(-7.9, 0, -8.9);
    g.rotation.y = 0.35;
    scene.add(g);
    add(G(new THREE.CylinderGeometry(0.2, 0.3, 1.22, 4)), mWood, 0, 0.61, 0, g).rotation.y = Math.PI / 4;
    add(G(new THREE.BoxGeometry(0.8, 0.07, 0.8)), mWood, 0, 0.035, 0, g);
    add(G(new THREE.BoxGeometry(0.98, 0.05, 0.72)), mWood, 0, 1.3, 0, g).rotation.x = 0.42;
    add(G(new THREE.PlaneGeometry(0.7, 0.7)), std({ map: texCloth, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.82, 0.37, g).rotation.x = 0.1;
    add(G(new THREE.BoxGeometry(0.8, 0.06, 0.52)), std({ map: texPages, emissive: 0xffe0a0, emissiveMap: texPages, emissiveIntensity: 0.04, roughness: 0.85, color: 0xb8ab90 }), 0, 1.36, 0, g).rotation.x = 0.42;
    const shelfMat = std({ map: texShelf, roughness: 0.9, color: 0xb0a89c });
    const shelfGeo = G(new THREE.BoxGeometry(1.6, 4.2, 0.36));
    add(shelfGeo, shelfMat, -9.25, 2.1, Z0 + 0.2);
    add(shelfGeo, shelfMat, -7.6, 2.1, Z0 + 0.2);
    add(shelfGeo, shelfMat, -AISLE_X + 0.2, 2.1, -9.0).rotation.y = Math.PI / 2;
    add(shelfGeo, shelfMat, -AISLE_X + 0.2, 2.1, -7.35).rotation.y = Math.PI / 2;
    candleStand(-6.7, -9.6, 7, 0.95);
    stationLight('catequese', -7.6, 3.2, -8.0, 0xffb872, 13);
  }

  // Cronograma: a roda do calendário
  const wheel: THREE.Mesh[] = [];
  let wheelKick = 0;
  {
    const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
    const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    const feasts = Array.from({ length: 16 }, (_, i) => (i % 2 ? '☩' : '✚'));
    const g = new THREE.Group();
    g.position.set(-AISLE_X + 0.12, 3.4, 3.0);
    g.rotation.y = Math.PI / 2;
    scene.add(g);
    const mk = (tex: THREE.Texture, r: number, z: number) => {
      wheel.push(add(G(new THREE.CircleGeometry(r, 72)), std({ map: tex, transparent: true, roughness: 0.4, metalness: 0.3, emissive: 0xffd28a, emissiveMap: tex, emissiveIntensity: 0.08 }), 0, 0, z, g));
    };
    mk(track(T.wheelRing(months, 0.74, '#c9983a', '#3a1608')), 2.25, 0.02);
    mk(track(T.wheelRing(feasts, 0.72, '#16305c', '#f0cd72')), 1.66, 0.04);
    mk(track(T.wheelRing(days, 0.62, '#6e1418', '#f3dc9a')), 1.19, 0.06);
    mk(track(T.wheelCore()), 0.74, 0.08);
    add(G(new THREE.TorusGeometry(2.3, 0.07, 8, 72)), mGoldTrim, 0, 0, 0.03, g);
    add(G(new THREE.ConeGeometry(0.11, 0.34, 4)), mGoldTrim, 0, 2.52, 0.1, g).rotation.z = Math.PI;
    candleStand(-9.3, 5.7, 7, 0.95);
    candleStand(-9.3, 0.3, 7, 0.95);
    stationLight('cronograma', -7.6, 3.8, 3.6, 0xffcf9a, 11);
  }

  // Início: o selo da missão no piso, sob a cúpula
  const sealMat = track(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false, color: 0x8a8a8a }));
  const seal = add(G(new THREE.CircleGeometry(1.5, 64)), sealMat, 0, 0.012, DOME_Z);
  seal.rotation.x = -Math.PI / 2;
  seal.renderOrder = 3;
  const starGeo = G(new THREE.RingGeometry(1.86, 1.94, 8, 1));
  const starMat = track(new THREE.MeshBasicMaterial({ color: 0xd9a441, transparent: true, opacity: 0.6, depthWrite: false }));
  const st = add(starGeo, starMat, 0, 0.01, DOME_Z);
  st.rotation.x = -Math.PI / 2;
  const st2 = add(starGeo, starMat, 0, 0.01, DOME_Z);
  st2.rotation.set(-Math.PI / 2, 0, Math.PI / 8);
  add(G(new THREE.RingGeometry(1.52, 1.6, 64)), starMat, 0, 0.011, DOME_Z).rotation.x = -Math.PI / 2;
  let sealLevel = 0;

  // Coro: o kliros
  const klirosTop = new THREE.Group();
  const notes: { s: THREE.Sprite; seed: number }[] = [];
  {
    const g = new THREE.Group();
    g.position.set(7.9, 0, -8.9);
    scene.add(g);
    add(G(new THREE.CylinderGeometry(0.5, 0.6, 0.12, 6)), mWood, 0, 0.06, 0, g);
    add(G(new THREE.CylinderGeometry(0.09, 0.12, 1.25, 6)), mWood, 0, 0.7, 0, g);
    klirosTop.position.y = 1.32;
    g.add(klirosTop);
    const pageMat = std({ map: texPages, roughness: 0.85, color: 0xb8ab90 });
    const boardGeo = G(new THREE.BoxGeometry(0.86, 0.04, 0.6));
    const bookGeo = G(new THREE.BoxGeometry(0.72, 0.03, 0.46));
    const lipGeo = G(new THREE.BoxGeometry(0.86, 0.07, 0.04));
    for (const a of [0, Math.PI]) {
      const yaw = new THREE.Group();
      yaw.rotation.y = a;
      klirosTop.add(yaw);
      const slope = new THREE.Group();
      slope.position.set(0, 0.2, 0.25);
      slope.rotation.x = 0.72;
      yaw.add(slope);
      add(boardGeo, mWood, 0, 0, 0, slope);
      add(bookGeo, pageMat, 0, 0.036, -0.01, slope);
      add(lipGeo, mBrass, 0, 0.035, 0.3, slope);
    }
    add(G(new THREE.BoxGeometry(0.9, 0.06, 0.1)), mBrass, 0, 0.42, 0, klirosTop);
    add(G(new THREE.BoxGeometry(0.3, 0.2, 0.3)), mWood, 0, 0.02, 0, klirosTop);
    // estalas do coro
    // estalas: encosto alto, assento e divisórias
    const backGeo = G(new THREE.BoxGeometry(0.14, 2.3, 4.9));
    const seatGeo = G(new THREE.BoxGeometry(0.55, 0.5, 4.9));
    const divGeo = G(new THREE.BoxGeometry(0.62, 1.25, 0.1));
    add(backGeo, mWood, AISLE_X - 0.09, 1.15, -8.0);
    add(seatGeo, mWood, AISLE_X - 0.43, 0.25, -8.0);
    add(G(new THREE.BoxGeometry(0.2, 0.08, 4.9)), mBrass, AISLE_X - 0.12, 2.32, -8.0);
    for (let i = 0; i <= 4; i++) add(divGeo, mWood, AISLE_X - 0.43, 0.63, -10.4 + i * 1.2);
    const tallGeo = G(new THREE.CylinderGeometry(0.04, 0.12, 1.5, 10));
    const tall = (x: number, z: number) => {
      add(tallGeo, mBrass, x, 0.75, z);
      staticCandle(x, 1.5, z, 0.7, 0.24);
      addGlow(scene, x, 2.4, z, 1.8);
    };
    tall(6.75, -9.9);
    tall(9.1, -7.6);
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: texGlow, color: 0xffd9a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
      s.scale.setScalar(0.06 + (i % 4) * 0.022);
      g.add(s);
      notes.push({ s, seed: i * 1.37 });
    }
    stationLight('coro', 7.2, 3.0, -6.9, 0xffb872, 9);
  }

  // Mesa do ágape
  {
    const g = new THREE.Group();
    g.position.set(8.0, 0, 3.1);
    g.rotation.y = -0.16;
    scene.add(g);
    add(G(new THREE.BoxGeometry(1.5, 0.86, 3.4)), std({ color: 0xcfc4ae, roughness: 0.9 }), 0, 0.45, 0, g);
    add(G(new THREE.BoxGeometry(1.56, 0.05, 0.5)), std({ map: texCloth, roughness: 0.9 }), 0, 0.89, 0, g);
    const breadMat = std({ map: track(T.breadTop()), roughness: 0.85 });
    const breadGeo = G(new THREE.CylinderGeometry(0.26, 0.28, 0.13, 28));
    add(breadGeo, breadMat, 0, 0.98, 0, g);
    add(breadGeo, breadMat, 0.28, 0.95, 0.95, g).scale.setScalar(0.8);
    add(breadGeo, breadMat, -0.3, 0.95, -1.0, g).scale.setScalar(0.72);
    const jug = [[0, 0], [0.13, 0], [0.19, 0.14], [0.17, 0.3], [0.08, 0.42], [0.07, 0.52], [0.11, 0.58]].map(([x, y]) => new THREE.Vector2(x, y));
    add(G(new THREE.LatheGeometry(jug, 24)), mBrass, -0.35, 0.89, 0.55, g);
    add(G(new THREE.CylinderGeometry(0.3, 0.2, 0.14, 20, 1, true)), mWood, 0.3, 0.96, -0.95, g);
    const fruitGeo = G(new THREE.SphereGeometry(0.085, 14, 10));
    [0x8f1e18, 0xb06f16, 0x621530, 0xa1821f, 0x8f1e18, 0x56721f].forEach((c, i, arr) => {
      const a = (i / arr.length) * Math.PI * 2;
      add(fruitGeo, std({ color: c, roughness: 0.5 }), 0.3 + Math.cos(a) * 0.14, 1.04 + (i % 2) * 0.05, -0.95 + Math.sin(a) * 0.14, g);
    });
    const cup = [[0, 0], [0.07, 0], [0.02, 0.03], [0.02, 0.12], [0.08, 0.2], [0.085, 0.27]].map(([x, y]) => new THREE.Vector2(x, y));
    const cupGeo = G(new THREE.LatheGeometry(cup, 18));
    add(cupGeo, mBrass, 0.42, 0.89, 0.3, g);
    add(cupGeo, mBrass, -0.42, 0.89, -0.4, g);
    const benchGeo = G(new THREE.BoxGeometry(0.4, 0.46, 3.0));
    add(benchGeo, mWood, -1.15, 0.23, 0, g);
    add(benchGeo, mWood, 1.15, 0.23, 0, g);
    g.updateMatrixWorld(true);
    const holderGeo = G(new THREE.CylinderGeometry(0.04, 0.09, 0.3, 10));
    for (const z of [-1.4, 1.4]) {
      add(holderGeo, mBrass, 0, 1.04, z, g);
      const w = g.localToWorld(V(0, 1.19, z));
      staticCandle(w.x, w.y, w.z, 0.34, 0.2);
      addGlow(scene, w.x, 1.9, w.z, 1.8);
    }
    stationLight('mesa', 7.0, 2.9, 3.9, 0xffa868, 10);
  }

  // velas fixas: uma malha instanciada + um ponto de chama por vela
  const candles = new THREE.InstancedMesh(candleGeo, mWax, candleMx.length);
  candleMx.forEach((m, i) => candles.setMatrixAt(i, m));
  candles.frustumCulled = false;
  scene.add(candles);
  const flameGeo = G(new THREE.BufferGeometry());
  flameGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
  flameGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(fSeed, 1));
  flameGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(fSize, 1));
  const flameMat = track(flameMaterial(texFlame));
  const flamePoints = new THREE.Points(flameGeo, flameMat);
  flamePoints.frustumCulled = false;
  scene.add(flamePoints);

  // ---------- riqueza da nave ----------
  // anéis de bronze nas colunas
  const ringLo = G(new THREE.TorusGeometry(0.45, 0.04, 8, 28));
  const ringHi = G(new THREE.TorusGeometry(0.41, 0.035, 8, 28));
  for (const sx of [-1, 1]) {
    for (const z of COL_Z) {
      add(ringLo, mBrass, sx * NAVE_X, 0.56, z).rotation.x = Math.PI / 2;
      add(ringHi, mBrass, sx * NAVE_X, 4.96, z).rotation.x = Math.PI / 2;
      add(ringHi, mBrass, sx * NAVE_X, 1.7, z).rotation.x = Math.PI / 2;
    }
    add(ringLo, mBrass, sx * (AP_A + 0.3), 0.66, Z0 + 0.45).rotation.x = Math.PI / 2;
    add(ringHi, mBrass, sx * (AP_A + 0.3), 2.2, Z0 + 0.45).rotation.x = Math.PI / 2;
    add(ringHi, mBrass, sx * (AP_A + 0.3), WALL_H - 0.56, Z0 + 0.45).rotation.x = Math.PI / 2;
  }
  // cancela de mármore com a passagem central aberta
  {
    const slabMat = std({ map: track(T.parapetTexture()), roughness: 0.45, color: 0x8d8478 });
    slabMat.map!.repeat.set(0.34, 1);
    const slabGeo = G(new THREE.BoxGeometry(3.3, 0.95, 0.12));
    const postGeo = G(new THREE.BoxGeometry(0.2, 1.22, 0.2));
    const knobGeo = G(new THREE.OctahedronGeometry(0.13));
    const railGeo = G(new THREE.BoxGeometry(3.5, 0.07, 0.2));
    for (const sx of [-1, 1]) {
      add(slabGeo, slabMat, sx * 3.15, 0.5, Z0 + 0.42);
      add(railGeo, mBrass, sx * 3.15, 1.0, Z0 + 0.42);
      for (const px of [1.4, 4.85]) {
        add(postGeo, mStone, sx * px, 0.61, Z0 + 0.42);
        add(knobGeo, mBrass, sx * px, 1.34, Z0 + 0.42);
      }
    }
  }
  // passadeira da nave, com respiro para o selo no piso
  {
    const texCarpet = track(T.carpet());
    const mCarpet = std({ map: texCarpet, roughness: 0.95 });
    const c1 = add(G(new THREE.PlaneGeometry(2.5, 14)), mCarpet, 0, 0.016, 9.2);
    c1.rotation.x = -Math.PI / 2;
    const texCarpet2 = track(T.carpet());
    texCarpet2.repeat.set(1, 2.4);
    const c2 = add(G(new THREE.PlaneGeometry(2.5, 5.6)), std({ map: texCarpet2, roughness: 0.95 }), 0, 0.016, -6.6);
    c2.rotation.x = -Math.PI / 2;
  }
  // cortinas presas às colunas do arco: o tecido ondula devagar
  const curtains: { geo: THREE.PlaneGeometry; base: Float32Array; sx: number }[] = [];
  {
    const mCurtain = std({ map: track(T.curtain()), roughness: 0.95, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) {
      const geo = G(new THREE.PlaneGeometry(1.25, 6.0, 14, 30));
      add(geo, mCurtain, sx * (AP_A - 0.5), 3.55, Z0 - 0.16);
      curtains.push({ geo, base: Float32Array.from(geo.attributes.position.array), sx });
    }
    add(G(new THREE.CylinderGeometry(0.03, 0.03, AP_A * 2 + 0.6, 8)), mBrass, 0, 6.58, Z0 - 0.16).rotation.z = Math.PI / 2;
  }
  // ícones emoldurados na parede do arco (rostos da própria pintura)
  const iconMats: THREE.MeshStandardMaterial[] = [];
  {
    const frameGeo = G(new THREE.BoxGeometry(1.18, 1.42, 0.08));
    const picGeo = G(new THREE.PlaneGeometry(0.98, 1.22));
    const shelfGeo = G(new THREE.BoxGeometry(1.3, 0.06, 0.3));
    [-8.75, -6.65, 6.65, 8.75].forEach((x) => {
      add(frameGeo, mGoldTrim, x, 3.15, Z0 + 0.05);
      const m = std({ roughness: 0.6, color: 0x999999 });
      iconMats.push(m);
      add(picGeo, m, x, 3.15, Z0 + 0.1);
      add(shelfGeo, mWood, x, 2.3, Z0 + 0.18);
      for (let i = 0; i < 3; i++) staticCandle(x - 0.4 + i * 0.4, 2.33, Z0 + 0.22, 0.14 + (i % 2) * 0.06, 0.13);
    });
  }
  // turíbulo: balança em pêndulo e solta incenso
  const censer = new THREE.Group();
  const CENSER_LEN = 4.6;
  const smoke: { s: THREE.Sprite; life: number; v: THREE.Vector3 }[] = [];
  let smokeClock = 0;
  {
    censer.position.set(3.55, 1.75 + CENSER_LEN, Z0 + 1.15);
    scene.add(censer);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const c = add(chainGeo, mBrass, Math.cos(a) * 0.05, -CENSER_LEN / 2, Math.sin(a) * 0.05, censer);
      c.scale.y = CENSER_LEN;
    }
    const bowl = [[0, 0], [0.05, 0.01], [0.11, 0.07], [0.12, 0.13], [0.1, 0.16]].map(([x, y]) => new THREE.Vector2(x, y));
    add(G(new THREE.LatheGeometry(bowl, 18)), mBrass, 0, -CENSER_LEN - 0.16, 0, censer);
    add(G(new THREE.ConeGeometry(0.1, 0.16, 12, 1, true)), mBrass, 0, -CENSER_LEN + 0.08, 0, censer);
    add(G(new THREE.OctahedronGeometry(0.035)), mBrass, 0, -CENSER_LEN + 0.19, 0, censer);
    const ember = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: texGlow, color: 0xff7a30, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    ember.position.set(0, -CENSER_LEN - 0.02, 0);
    ember.scale.setScalar(0.42);
    censer.add(ember);
    for (let i = 0; i < 34; i++) {
      const sp = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: texGlow, color: 0xc9b8a0, transparent: true, opacity: 0, depthWrite: false })));
      sp.visible = false;
      scene.add(sp);
      smoke.push({ s: sp, life: 1, v: V(0, 0, 0) });
    }
  }
  // página do livro do analógio, que vira de tempos em tempos
  const pagePivot = new THREE.Group();
  {
    const lectern = new THREE.Group();
    lectern.position.set(-7.9, 0, -8.9);
    lectern.rotation.y = 0.35;
    scene.add(lectern);
    const tilt = new THREE.Group();
    tilt.position.set(0, 1.405, 0.005);
    tilt.rotation.x = 0.42;
    lectern.add(tilt);
    tilt.add(pagePivot);
    add(G(new THREE.PlaneGeometry(0.37, 0.48)), std({ color: 0xcdbf9c, roughness: 0.9, side: THREE.DoubleSide }), 0.19, 0, 0, pagePivot).rotation.x = -Math.PI / 2;
  }

  // ---------- luz ----------
  scene.add(new THREE.AmbientLight(0x4a3423, 0.5));
  scene.add(new THREE.HemisphereLight(0xffcf96, 0x120805, 0.28));
  const altarLight = new THREE.PointLight(0xff9c4a, 20, 16, 1.7);
  altarLight.position.set(0, 2.3, Z0 + 0.4);
  scene.add(altarLight);
  const rackL = new THREE.PointLight(0xff8a3a, 12, 11, 1.8);
  rackL.position.set(-7.4, 1.9, Z0 + 1.9);
  scene.add(rackL);
  const rackR = rackL.clone();
  rackR.position.x = 7.4;
  scene.add(rackR);
  const sun = new THREE.DirectionalLight(0xffe2b0, 0.3);
  sun.position.set(8, 12, 2);
  scene.add(sun);

  // ---------- incenso e feixes de luz ----------
  const hazes: THREE.ShaderMaterial[] = [];
  const haze = (w: number, h: number, x: number, y: number, z: number, color: number, op: number, scale: [number, number], drift: [number, number], shaped = 0) => {
    const m = track(hazeMaterial(color, op, scale, drift, shaped));
    hazes.push(m);
    return add(G(new THREE.PlaneGeometry(w, h)), m, x, y, z);
  };
  haze(13, 7, 0, 3.4, Z0 + 0.9, 0xb89060, 0.09, [2.2, 1.6], [0.02, -0.035]);
  haze(15, 8, 0, 4.2, -6.0, 0x9a7650, 0.1, [1.8, 1.4], [-0.015, -0.03]);
  haze(18, 9, 0, 4.6, 3.0, 0x8a6a48, 0.08, [1.6, 1.2], [0.02, -0.02]);
  // o grande feixe, do alto à direita até os santos
  const mainRay = haze(3.4, 13, 2.6, 6.6, Z0 - 0.9, 0xffd89a, 0.2, [1.4, 4.0], [0.0, 0.05], 1);
  mainRay.rotation.z = 0.62;
  const mainRay2 = haze(2.0, 12, 3.7, 6.5, Z0 - 0.4, 0xffe2b0, 0.12, [1.0, 3.0], [0.0, 0.04], 1);
  mainRay2.rotation.z = 0.7;
  bays.forEach((zc, i) => {
    const r = haze(2.2, 12, NAVE_X - 3.6, 6.4, zc + 0.6, 0xffd08a, 0.13, [1.2, 3.0], [0.0, 0.03 + i * 0.004], 1);
    r.rotation.set(0, 0.25, 0.62);
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const r = haze(1.6, 11, Math.cos(a) * 1.7, CEIL_Y - 4.6, DOME_Z + Math.sin(a) * 1.7, 0xffd89a, 0.1, [1.0, 3.0], [0.0, 0.03], 1);
    r.rotation.y = -a + Math.PI / 2;
    r.rotateZ(0.28);
  }

  // poeira dourada
  const DUST = 900;
  const dustGeo = G(new THREE.BufferGeometry());
  const dPos = new Float32Array(DUST * 3);
  const dSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    dPos[i * 3] = (Math.random() - 0.5) * 18;
    dPos[i * 3 + 1] = Math.random() * 10 + 0.2;
    dPos[i * 3 + 2] = Math.random() * 30 - 13;
    dSeed[i] = Math.random() * 100;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = track(new THREE.PointsMaterial({ map: texDust, size: 0.07, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  scene.add(new THREE.Points(dustGeo, dustMat));

  // halos de luz sobre cada santo (para o brilho no hover)
  const halos = HALO_UV.map(([u, v]) => {
    const s = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: texGlow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    paintPoint(u, v, s.position);
    s.position.z += 0.25;
    s.scale.setScalar(2.6);
    scene.add(s);
    return s;
  });
  const haloLevel = [0, 0, 0, 0, 0];
  const anchorsWorld = AREAS.map((a) => paintPoint(a.anchor[0], a.anchor[1]));
  const hoverUV = new THREE.Vector2(0.5, 0.5);

  // ---------- texturas carregadas ----------
  const loader = new THREE.TextureLoader();
  let loaded = 0;
  const loadTex = (url: string) =>
    new Promise<THREE.Texture>((res, rej) =>
      loader.load(url, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        loaded++;
        opts.onProgress?.(loaded / 6);
        res(track(t));
      }, undefined, rej),
    );

  // ---------- pós-processamento ----------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.26, 0.6, 0.92);
  composer.addPass(bloom);
  const finalPass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.9 }, uChroma: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime; uniform float uVig; uniform float uChroma; varying vec2 vUv;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 c = vUv - 0.5;
        float d = dot(c, c);
        vec2 off = c * d * uChroma;
        vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
        float l = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, col * vec3(1.08, 0.98, 0.86), smoothstep(0.0, 0.6, l));
        col += vec3(0.012, 0.004, 0.0) * (1.0 - l);
        col *= 1.0 - uVig * smoothstep(0.1, 0.6, d);
        col += (rnd(vUv * 900.0 + uTime) - 0.5) * 0.03;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  composer.addPass(finalPass);
  composer.addPass(new OutputPass());

  // ---------- estado da câmera ----------
  const state = {
    place: 'intro' as Place | 'intro',
    travelling: false,
    fov: 42,
    shift: 0,
    shiftTarget: 0,
    bobEnv: 0,
    travelled: 0,
    roll: 0,
    hover: null as AreaId | null,
    logoHover: false,
    px: 0,
    py: 0,
    spx: 0,
    spy: 0,
    speed: 0,
    exposure: 0,
    hoverK: 0,
  };
  const prevPos = camera.position.clone();
  const tmp = V(0, 0, 0);
  const tmp2 = V(0, 0, 0);
  const right = V(1, 0, 0);
  let activeTl: gsap.core.Tween | null = null;
  let introSkip: (() => void) | null = null;

  const PAINT_HALF_X = Math.abs(paintPoint(0, 0.5).x);
  const heroStation = (): Station => {
    const aspect = camera.aspect;
    const f = Math.tan(THREE.MathUtils.degToRad(STATIONS.hero.fov / 2));
    const dist = THREE.MathUtils.clamp(Math.max((PAINT_HALF_X * 2) / 0.6 / (2 * f * aspect), PAINT_H / 0.56 / (2 * f)), 7, 16);
    return { ...STATIONS.hero, pos: V(0, 2.9, Z0 - AP_B * 0.75 + dist) };
  };
  const stationOf = (p: Place): Station => (p === 'hero' ? heroStation() : STATIONS[p]);

  const viaPoints = (from: Station, to: Station, toPlace: Place): THREE.Vector3[] => {
    if (state.place === 'intro') return [];
    if (from.side === 'L' && to.side === 'L') return [V(-6.4, 2.2, 1.6)];
    if (from.side === 'R' && to.side === 'R') return [V(6.4, 2.2, 1.6)];
    if (from.side === 'C' && to.side === 'C') return [V(0, 3.2, 1.0)];
    if (toPlace === 'hero' || state.place === 'hero') {
      const sx = to.side === 'C' ? from.pos.x : to.pos.x;
      return [V(sx * 0.45, 2.4, -1.4)];
    }
    return [V(0, 2.5, -0.6)];
  };

  function travelTo(place: Place): Promise<void> {
    activeTl?.kill();
    const from: Station = { pos: basePos.clone(), look: lookTarget.clone(), fov: state.fov, shift: state.shift, side: state.place === 'intro' ? 'C' : STATIONS[state.place as Place].side };
    const to = stationOf(place);
    const pts = [from.pos.clone(), ...viaPoints(from, to, place), to.pos.clone()];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const len = curve.getLength();
    const dur = THREE.MathUtils.clamp(2.0 + len * 0.17, 2.6, 4.6) * speedK;
    state.travelling = true;
    state.travelled = 0;
    state.shiftTarget = place === 'hero' ? 0 : to.shift;
    if (place === 'cronograma') wheelKick += 5;
    const p = { t: 0 };
    let last = 0;
    return new Promise<void>((resolve) => {
      activeTl = gsap.to(p, {
        t: 1,
        duration: dur,
        ease: 'power2.inOut',
        onUpdate: () => {
          const t = p.t;
          curve.getPointAt(t, basePos);
          const env = Math.sin(Math.PI * t);
          state.bobEnv = calm ? 0 : env;
          state.travelled += (t - last) * len;
          last = t;
          const e = t * t * (3 - 2 * t);
          lookTarget.lerpVectors(from.look, to.look, e);
          if (pts.length > 2) {
            curve.getPointAt(Math.min(1, t + 0.2), tmp);
            tmp.y = THREE.MathUtils.lerp(tmp.y, to.look.y, 0.5);
            lookTarget.lerp(tmp, env * 0.5);
          }
          state.fov = THREE.MathUtils.lerp(from.fov, to.fov, e) + env * (calm ? 0 : 7);
          state.shift = THREE.MathUtils.lerp(from.shift, state.shiftTarget, e);
        },
        onComplete: () => {
          state.place = place;
          state.travelling = false;
          state.bobEnv = 0;
          activeTl = null;
          resolve();
        },
      });
    });
  }

  function playIntro(skip = false): Promise<void> {
    const to = heroStation();
    const pts = [V(0, 1.7, 17), V(0.8, 1.75, 11), V(-0.6, 2.0, 5.5), V(0.3, 2.7, 1.5), to.pos.clone()];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const len = curve.getLength();
    const p = { t: 0 };
    let last = 0;
    lookTarget.copy(to.look);
    gsap.to(fresco.uniforms.uReveal, { value: 1, duration: 2.4 * speedK, delay: 0.3 * speedK, ease: 'power1.out' });
    gsap.to(sealMat, { opacity: 1, duration: 2 * speedK });
    gsap.fromTo(state, { exposure: 0 }, { exposure: 1, duration: 2.4 * speedK, ease: 'power2.out' });
    return new Promise<void>((resolve) => {
      const finish = () => {
        state.place = 'hero';
        state.travelling = false;
        state.bobEnv = 0;
        state.fov = to.fov;
        activeTl = null;
        introSkip = null;
        resolve();
      };
      state.travelling = true;
      const upd = (bob: boolean) => () => {
        curve.getPointAt(p.t, basePos);
        state.bobEnv = bob && !calm ? Math.sin(Math.PI * p.t) : 0;
        state.travelled += (p.t - last) * len;
        last = p.t;
        state.fov = to.fov + (bob && !calm ? Math.sin(Math.PI * p.t) * 10 : 0);
      };
      activeTl = gsap.to(p, { t: 1, duration: (skip ? 0.9 : 6.2) * speedK, ease: skip ? 'power2.out' : 'power2.inOut', onUpdate: upd(!skip), onComplete: finish });
      introSkip = () => {
        if (!activeTl) return;
        activeTl.kill();
        activeTl = gsap.to(p, { t: 1, duration: (0.9 * (1 - p.t) + 0.2) * speedK, ease: 'power3.out', onUpdate: upd(false), onComplete: finish });
      };
    });
  }

  // ---------- quadro a quadro ----------
  const clock = new THREE.Timer();
  let raf = 0;
  let disposed = false;
  let frames = 0;
  const anchorsOut: Anchor[] = AREAS.map((a) => ({ id: a.id, x: 0, y: 0, visible: false }));
  const size = { w: 1, h: 1 };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (w === size.w && h === size.h) return;
    size.w = w;
    size.h = h;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    flameMat.uniforms.uScale.value = h * renderer.getPixelRatio() * 1.15;
    if (state.place === 'hero' && !state.travelling) basePos.copy(heroStation().pos);
  }

  function frame() {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    clock.update();
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsed();
    frames++;
    resize();

    state.spx += (state.px - state.spx) * Math.min(1, dt * 3.2);
    state.spy += (state.py - state.spy) * Math.min(1, dt * 3.2);
    const par = state.travelling ? 0.12 : state.place === 'hero' ? 0.55 : 0.2;

    camera.position.copy(basePos);
    const bob = Math.sin(state.travelled * 3.4) * 0.034 * state.bobEnv;
    const sway = Math.cos(state.travelled * 1.7) * 0.022 * state.bobEnv;
    // deriva de repouso: para quando o cursor está sobre um santo, para o botão não fugir
    const idle = state.travelling || opts.fast ? 0 : 1 - state.hoverK;
    camera.position.y += bob + Math.sin(t * 0.6) * 0.02 * idle;
    if (state.place === 'hero') camera.position.z += Math.sin(t * 0.17) * 0.22 * idle;
    tmp.subVectors(lookTarget, basePos).normalize();
    tmp2.crossVectors(tmp, camera.up.set(0, 1, 0)).normalize();
    camera.position.addScaledVector(tmp2, sway + state.spx * par + Math.sin(t * 0.23) * 0.06 * idle);
    camera.position.y += -state.spy * par * 0.5;

    // o olhar se inclina para o santo sob o cursor
    tmp.copy(lookTarget);
    const hi = state.hover ? AREAS.findIndex((a) => a.id === state.hover) : -1;
    state.hoverK += ((hi >= 0 && state.place === 'hero' && !state.travelling ? 1 : 0) - state.hoverK) * Math.min(1, dt * 5);
    if (hi >= 0) hoverUV.set(HALO_UV[hi][0], HALO_UV[hi][1]);
    if (state.place === 'hero') tmp.x += (hoverUV.x - 0.5) * 1.1 * state.hoverK;
    camera.lookAt(tmp);
    const vx = (basePos.x - prevPos.x) / Math.max(dt, 1e-3);
    const vz = (basePos.z - prevPos.z) / Math.max(dt, 1e-3);
    const speed = Math.hypot(vx, vz, (basePos.y - prevPos.y) / Math.max(dt, 1e-3));
    state.speed += (speed - state.speed) * Math.min(1, dt * 6);
    tmp2.set(vx, 0, vz);
    const lateral = tmp2.dot(right.set(1, 0, 0).applyQuaternion(camera.quaternion));
    state.roll += (THREE.MathUtils.clamp(-lateral * 0.012, -0.06, 0.06) * (calm ? 0 : 1) - state.roll) * Math.min(1, dt * 4);
    camera.rotateZ(state.roll);
    prevPos.copy(basePos);

    camera.fov = state.fov;
    camera.filmOffset = state.shift * camera.getFilmWidth() * (size.w < 1100 ? 0.82 : 1);
    camera.updateProjectionMatrix();

    // lâmpadas: mola amortecida + impulso da passagem da câmera
    for (const L of lamps) {
      const dx = L.world.x - camera.position.x;
      const dz = L.world.z - camera.position.z;
      const d2 = dx * dx + dz * dz + Math.pow(L.world.y - camera.position.y, 2) * 0.25;
      if (d2 < 12 && state.speed > 0.3) {
        const k = (1 - d2 / 12) * dt * 0.9;
        L.vz += -vx * k;
        L.vx += vz * k;
      }
      L.vx += (-L.ax * 7 - L.vx * 0.5) * dt;
      L.vz += (-L.az * 7 - L.vz * 0.5) * dt + Math.sin(t * 0.7 + L.world.x * 2) * 0.02 * dt;
      L.ax = THREE.MathUtils.clamp(L.ax + L.vx * dt, -0.7, 0.7);
      L.az = THREE.MathUtils.clamp(L.az + L.vz * dt, -0.7, 0.7);
      L.pivot.rotation.x = L.ax;
      L.pivot.rotation.z = L.az;
    }
    const under = Math.abs(basePos.x) < 3 && Math.abs(basePos.z - DOME_Z) < 4.5 ? 1 : 0;
    chandV += (-chandA * 1.5 - chandV * 0.35) * dt + state.speed * dt * 0.02 * under;
    chandA += chandV * dt;
    chand.rotation.y = chandA + t * 0.03;
    chand.rotation.z = Math.sin(t * 0.5) * 0.012;

    // velas
    const flick = 1 + Math.sin(t * 9.1) * 0.05 + Math.sin(t * 17.7) * 0.04 + Math.sin(t * 3.3) * 0.03;
    const lean = THREE.MathUtils.clamp(state.speed * 0.012, 0, 0.09);
    for (const f of movingFlames) {
      const n = Math.sin(t * 11 + f.seed) * 0.5 + Math.sin(t * 23.3 + f.seed * 2.1) * 0.5;
      f.s.scale.set(f.size * (0.5 + n * 0.05), f.size * (1 + n * 0.14 + lean * 2), 1);
    }
    flameMat.uniforms.uTime.value = t;
    flameMat.uniforms.uLean.value = -Math.sign(vx) * lean * 0.2;
    lights.uFlick.value = flick;
    altarLight.intensity = 20 * flick;
    rackL.intensity = 12 * (2 - flick);
    rackR.intensity = 12 * flick;

    // cortinas ondulando
    for (const c of curtains) {
      const p = c.geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const bx = c.base[i * 3];
        const by = c.base[i * 3 + 1];
        const tie = Math.exp(-Math.pow((by + 0.9) / 0.85, 2)); // amarrada na altura do nó
        const hang = THREE.MathUtils.smoothstep(by, 2.9, -3.0);
        const wave = Math.sin(bx * 9 + t * 0.9 + by * 1.3) * 0.045 + Math.sin(bx * 17 - t * 0.6) * 0.02;
        p.setX(i, (bx - c.sx * 0.28 * tie) * (1 - 0.5 * tie) + c.sx * 0.3 * tie + Math.sin(t * 0.5 + by) * 0.012 * hang);
        p.setZ(i, wave * (0.35 + hang) + Math.sin(bx * 9) * 0.05);
      }
      p.needsUpdate = true;
      c.geo.computeVertexNormals();
    }
    // turíbulo em pêndulo, com rastro de incenso
    const swing = Math.sin(t * 1.55) * 0.3;
    censer.rotation.z = swing;
    censer.rotation.x = Math.sin(t * 0.8) * 0.04;
    smokeClock += dt;
    if (smokeClock > 0.11) {
      smokeClock = 0;
      const sp = smoke.find((q) => q.life >= 1);
      if (sp) {
        sp.life = 0;
        sp.s.visible = true;
        sp.s.position.set(censer.position.x + Math.sin(swing) * CENSER_LEN, censer.position.y - Math.cos(swing) * CENSER_LEN + 0.12, censer.position.z);
        sp.v.set(Math.cos(t * 1.55) * 0.25 + (Math.random() - 0.5) * 0.08, 0.22 + Math.random() * 0.12, (Math.random() - 0.5) * 0.08);
      }
    }
    for (const q of smoke) {
      if (q.life >= 1) continue;
      q.life += dt / 3.8;
      q.v.x *= 1 - dt * 0.9;
      q.s.position.addScaledVector(q.v, dt);
      q.s.position.x += Math.sin(t * 1.3 + q.s.position.y * 2) * dt * 0.05;
      q.s.scale.setScalar(0.16 + q.life * 0.95);
      q.s.material.opacity = Math.sin(Math.min(1, q.life) * Math.PI) * 0.13;
      if (q.life >= 1) q.s.visible = false;
    }
    // a página vira a cada poucos segundos
    const pg = Math.min(1, (t % 9) / 1.8);
    const pgE = pg * pg * (3 - 2 * pg);
    pagePivot.rotation.z = pgE * Math.PI;
    pagePivot.visible = pg > 0.02 && pg < 0.98;

    // roda do calendário
    wheelKick *= Math.pow(0.25, dt);
    wheel[0].rotation.z -= dt * (0.03 + wheelKick * 0.25);
    wheel[1].rotation.z += dt * (0.05 + wheelKick * 0.42);
    wheel[2].rotation.z -= dt * (0.09 + wheelKick * 0.7);
    wheel[3].rotation.z += dt * 0.02;

    klirosTop.rotation.y = 0.5 + Math.sin(t * 0.22) * 0.28;
    const atCoro = state.place === 'coro' || state.hover === 'coro' ? 1 : 0.2;
    for (const nt of notes) {
      const k = (t * 0.22 + nt.seed) % 1;
      nt.s.position.set(Math.sin(nt.seed * 5 + k * 5) * 0.5, 1.6 + k * 2.6, Math.cos(nt.seed * 3 + k * 4) * 0.5);
      nt.s.material.opacity = Math.sin(k * Math.PI) * 0.7 * atCoro;
    }

    // o santo sob o cursor se ilumina; a luz da área dele acende ao longe
    fresco.uniforms.uHover.value.set(hoverUV.x, hoverUV.y, state.hoverK);
    fresco.uniforms.uRay.value = 0.75 + Math.sin(t * 0.5) * 0.2;
    AREAS.forEach((a, i) => {
      const target = state.hover === a.id ? 1 : 0;
      haloLevel[i] += (target - haloLevel[i]) * Math.min(1, dt * 6);
      halos[i].material.opacity = (0.015 + Math.sin(t * 0.9 + i * 1.3) * 0.01 + haloLevel[i] * 0.07) * fresco.uniforms.uReveal.value;
      halos[i].scale.setScalar(2.6 + haloLevel[i] * 0.8);
      const l = stationLights[a.id];
      if (l) {
        const on = state.place === a.id ? 1.25 : 1 + haloLevel[i] * 0.8;
        l.intensity += (l.userData.base * on * flick - l.intensity) * Math.min(1, dt * 4);
      }
    });

    // o selo do piso e o lustre respondem à logo
    const sealOn = state.logoHover ? 1 : state.place === 'base' ? 0.7 : 0;
    sealLevel += (sealOn - sealLevel) * Math.min(1, dt * 4);
    sealMat.color.setScalar(0.42 + sealLevel * 0.55 + Math.sin(t * 1.4) * 0.03);
    floorU.uSeal.value = 0.12 + sealLevel;
    starMat.opacity = 0.45 + sealLevel * 0.5;
    st.rotation.z += dt * (0.05 + sealLevel * 0.7);
    st2.rotation.z -= dt * (0.05 + sealLevel * 0.7);
    chandLight.intensity += (55 * (1 + sealLevel * 0.6) * flick - chandLight.intensity) * Math.min(1, dt * 3);
    lights.uL2.value.w = 12 * (1 + sealLevel * 0.8);

    dome.rotation.y = t * 0.01;
    domeMat.emissiveIntensity = 0.3 + Math.sin(t * 0.8) * 0.03;

    const pos = dustGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < DUST; i++) {
      const s = dSeed[i];
      let y = pos.getY(i) + dt * (0.03 + (s % 7) * 0.006);
      if (y > 10.2) y = 0.2;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.3 + s) * dt * 0.05 + state.spx * dt * 0.08);
    }
    pos.needsUpdate = true;

    for (const m of timed) m.uniforms.uTime.value = t;
    for (const m of hazes) m.uniforms.uTime.value = t;
    floorU.uTime.value = t;
    floorU.uFlick.value = flick;

    renderer.toneMappingExposure = 1.0 * (0.04 + 0.96 * state.exposure);
    bloom.strength = 0.26 + state.bobEnv * 0.12;
    finalPass.uniforms.uTime.value = t;
    finalPass.uniforms.uChroma.value = 0.004 + state.bobEnv * 0.03;
    finalPass.uniforms.uVig.value = 0.95 + state.bobEnv * 0.5;

    if (noFx) renderer.render(scene, camera);
    else composer.render(dt);

    const showAnchors = state.place === 'hero' && !state.travelling;
    for (let i = 0; i < anchorsOut.length; i++) {
      tmp.copy(anchorsWorld[i]).project(camera);
      anchorsOut[i].x = (tmp.x * 0.5 + 0.5) * size.w;
      anchorsOut[i].y = (-tmp.y * 0.5 + 0.5) * size.h;
      anchorsOut[i].visible = showAnchors && tmp.z < 1;
    }
    opts.onFrame?.(anchorsOut, state.speed);
  }

  const onVis = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden && !disposed) {
      clock.update();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', onVis);

  const ready = Promise.all([loadTex('/img/saints.webp'), loadTex('/img/selo-512.png'), ...['atanasio', 'nissa', 'teologo', 'cirilo'].map((k) => loadTex(`/img/rosto-${k}.webp`))]).then(([p, s, ...faces]) => {
    faces.forEach((f, i) => {
      iconMats[i].map = f;
      iconMats[i].needsUpdate = true;
    });
    fresco.uniforms.uMap.value = p;
    sealMat.map = s;
    sealMat.needsUpdate = true;
    resize();
    raf = requestAnimationFrame(frame);
  });

  return {
    ready,
    playIntro,
    skipIntro: () => introSkip?.(),
    travelTo,
    setHover: (id) => {
      state.hover = id;
    },
    setLogoHover: (on) => {
      state.logoHover = on;
    },
    setPointer: (nx, ny) => {
      state.px = nx;
      state.py = ny;
    },
    debug: () => ({
      place: state.place,
      travelling: state.travelling,
      frames,
      cam: [camera.position.x, camera.position.y, camera.position.z].map((n) => +n.toFixed(3)),
      fov: +state.fov.toFixed(2),
      shift: +state.shift.toFixed(3),
      lampEnergy: +lamps.reduce((n, l) => n + Math.abs(l.ax) + Math.abs(l.az), 0).toFixed(4),
      halo: haloLevel.map((h) => +h.toFixed(2)),
      hoverK: +state.hoverK.toFixed(2),
      seal: +sealLevel.toFixed(3),
      chand: +chandLight.intensity.toFixed(1),
      paint: +fresco.uniforms.uReveal.value.toFixed(2),
      candles: candleMx.length,
      draws: renderer.info.render.calls,
    }),
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      activeTl?.kill();
      gsap.killTweensOf(fresco.uniforms.uReveal);
      gsap.killTweensOf(sealMat);
      gsap.killTweensOf(state);
      document.removeEventListener('visibilitychange', onVis);
      geos.forEach((g) => g.dispose());
      disposables.forEach((d) => d.dispose());
      candles.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
