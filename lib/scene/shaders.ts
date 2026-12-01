import * as THREE from 'three';

// Materiais próprios da igreja: mosaico que cintila, afresco da abside,
// piso polido com reflexo, fumaça de incenso e chamas.

export const FOG = { color: new THREE.Color(0x0b0705), density: 0.03 };

const COMMON = /* glsl */ `
  uniform vec3 uFogColor; uniform float uFogDensity; uniform float uTime;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5; float s = 0.0; for(int i=0;i<4;i++){ s += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; } return s; }
  vec3 fogged(vec3 c, float d){ float f = 1.0 - exp(-uFogDensity*uFogDensity*d*d); return mix(c, uFogColor, clamp(f, 0.0, 1.0)); }
`;

const VERT_WORLD = /* glsl */ `
  varying vec2 vUv; varying vec3 vW; varying vec3 vN;
  void main(){
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export interface SceneLights { uL0: { value: THREE.Vector4 }; uL1: { value: THREE.Vector4 }; uL2: { value: THREE.Vector4 }; uFlick: { value: number } }

const base = (lights: SceneLights) => ({
  uTime: { value: 0 },
  uFogColor: { value: FOG.color },
  uFogDensity: { value: FOG.density },
  uL0: lights.uL0,
  uL1: lights.uL1,
  uL2: lights.uL2,
  uFlick: lights.uFlick,
});

/** Mosaico: cada tessela tem inclinação própria e devolve a luz das velas quando a câmera se move. */
export function mosaicMaterial(lights: SceneLights, o: { tiles: [number, number]; a: number; b: number; mode?: number; side?: THREE.Side; gain?: number }) {
  return new THREE.ShaderMaterial({
    side: o.side ?? THREE.BackSide,
    uniforms: {
      ...base(lights),
      uTiles: { value: new THREE.Vector2(o.tiles[0], o.tiles[1]) },
      uA: { value: new THREE.Color(o.a) },
      uB: { value: new THREE.Color(o.b) },
      uMode: { value: o.mode ?? 0 },
      uGain: { value: o.gain ?? 1 },
    },
    vertexShader: VERT_WORLD,
    fragmentShader: /* glsl */ `
      ${COMMON}
      uniform vec2 uTiles; uniform vec3 uA; uniform vec3 uB; uniform float uMode; uniform float uGain;
      uniform vec4 uL0; uniform vec4 uL1; uniform vec4 uL2; uniform float uFlick;
      varying vec2 vUv; varying vec3 vW; varying vec3 vN;
      void light(vec4 L, vec3 n, vec3 V, inout float diff, inout float spec){
        vec3 d = L.xyz - vW; float dist = length(d); vec3 l = d / dist;
        float att = L.w / (1.0 + dist*dist*0.09);
        diff += max(dot(n, l), 0.0) * att;
        spec += pow(max(dot(reflect(-l, n), V), 0.0), 48.0) * att;
      }
      void main(){
        vec2 g = vUv * uTiles; vec2 id = floor(g); vec2 f = fract(g);
        float r = hash(id);
        float grout = smoothstep(0.0, 0.1, f.x) * smoothstep(1.0, 0.9, f.x) * smoothstep(0.0, 0.1, f.y) * smoothstep(1.0, 0.9, f.y);
        vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 n = normalize(N + (vec3(hash(id + 3.1), hash(id + 7.7), hash(id + 11.3)) - 0.5) * 0.4);
        vec3 V = normalize(cameraPosition - vW);
        float diff = 0.0; float spec = 0.0;
        light(uL0, n, V, diff, spec); light(uL1, n, V, diff, spec); light(uL2, n, V, diff, spec);
        vec3 tile = mix(uA, uB, r);
        // ornamento
        float orn = 0.0;
        if (uMode > 0.5 && uMode < 1.5) { // concha: cruz e medalhão
          vec2 p = (vUv - vec2(0.5, 0.42)) * vec2(2.2, 1.0);
          float ring = smoothstep(0.02, 0.0, abs(length(p) - 0.2));
          float cross = max(step(abs(p.x), 0.022) * step(abs(p.y), 0.15), step(abs(p.y - 0.03), 0.022) * step(abs(p.x), 0.1));
          orn = max(ring, cross);
          tile = mix(tile, vec3(0.03, 0.06, 0.2), smoothstep(0.2, 0.19, length(p)) * (1.0 - cross));
          tile = mix(tile, vec3(1.0, 0.9, 0.62), cross);
        } else if (uMode > 1.5) { // faixa: losangos vinho
          vec2 q = fract(vUv * vec2(uTiles.x / 6.0, 1.0)) - 0.5;
          float dmd = step(abs(q.x) + abs(q.y), 0.3);
          tile = mix(tile, vec3(0.32, 0.03, 0.04), dmd);
        }
        float tw = 0.75 + 0.25 * sin(uTime * (1.0 + r * 2.0) + r * 60.0);
        vec3 col = tile * (0.09 + diff * 0.85 * uFlick) + vec3(1.0, 0.86, 0.52) * spec * 1.0 * tw * (0.3 + r);
        col += vec3(1.0, 0.9, 0.6) * orn * 0.03;
        col *= (0.25 + 0.75 * grout) * uGain;
        gl_FragColor = vec4(max(fogged(col, length(cameraPosition - vW) * 0.6), 0.0), 1.0);
      }`,
  });
}

/** A parede da abside: os santos são o próprio afresco, pintado sobre o reboco azul-noite. */
export function frescoMaterial(lights: SceneLights, rect: THREE.Vector4, arc: number, height: number) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      ...base(lights),
      uMap: { value: null as THREE.Texture | null },
      uRect: { value: rect }, // u0, v0, u1, v1 da pintura na parede
      uSize: { value: new THREE.Vector2(arc, height) },
      uReveal: { value: 0 },
      uHover: { value: new THREE.Vector3(0.5, 0.5, 0) },
      uRay: { value: 0.5 },
    },
    vertexShader: VERT_WORLD,
    fragmentShader: /* glsl */ `
      ${COMMON}
      uniform sampler2D uMap; uniform vec4 uRect; uniform vec2 uSize; uniform float uReveal; uniform vec3 uHover; uniform float uRay; uniform float uFlick;
      uniform vec4 uL0;
      varying vec2 vUv; varying vec3 vW; varying vec3 vN;
      void main(){
        vec2 m = vUv * uSize; // metros sobre a parede
        // reboco azul-noite em tesselas, com estrelas de ouro
        vec2 g = m * 15.0; vec2 id = floor(g); vec2 f = fract(g);
        float r = hash(id);
        float grout = smoothstep(0.0, 0.12, f.x) * smoothstep(1.0, 0.88, f.x) * smoothstep(0.0, 0.12, f.y) * smoothstep(1.0, 0.88, f.y);
        float glowLow = exp(-m.y * 0.42) * uFlick;
        float d0 = length(uL0.xyz - vW);
        float lit = 0.25 + 1.5 * glowLow + uL0.w * 0.06 / (1.0 + d0 * d0 * 0.05);
        float fall = mix(1.0, 0.45, smoothstep(2.0, 6.7, m.y));
        vec3 wall = mix(vec3(0.006, 0.011, 0.036), vec3(0.014, 0.027, 0.078), r) * lit * fall * (0.45 + 0.55 * grout);
        vec2 cell = floor(id / 13.0); vec2 sid = id + vec2(mod(cell.y, 2.0) * 6.0, 0.0); cell = floor(sid / 13.0); vec2 lc = mod(sid, 13.0) - 6.0;
        float star = step(abs(lc.x) + abs(lc.y), 1.0) * step(0.45, hash(cell + 3.0));
        wall += vec3(1.0, 0.74, 0.34) * star * grout * fall * (0.05 + 0.04 * sin(uTime * 1.3 + r * 50.0) + 0.1 * lit);
        // feixe de luz vindo do alto à direita, como na pintura
        vec2 pu = (vUv - uRect.xy) / (uRect.zw - uRect.xy);
        float band = pu.y - (0.1 + (1.0 - pu.x) * 0.72);
        float ray = exp(-band * band * 16.0) * smoothstep(0.1, 0.95, pu.x) * uRay;
        wall += vec3(0.5, 0.42, 0.24) * ray * 0.1;
        // a pintura
        vec4 p = texture2D(uMap, clamp(pu, 0.0, 1.0));
        float inside = step(0.0, pu.x) * step(pu.x, 1.0) * step(0.0, pu.y) * step(pu.y, 1.0);
        float edge = smoothstep(0.0, 0.16, pu.y) * smoothstep(1.0, 0.93, pu.y) * smoothstep(0.0, 0.06, pu.x) * smoothstep(1.0, 0.94, pu.x);
        float a = p.a * inside * edge * uReveal;
        vec2 hd = (pu - uHover.xy) * vec2(1.86, 1.0);
        float h = exp(-dot(hd, hd) * 11.0);
        float craq = 0.93 + 0.1 * fbm(m * 9.0) - 0.05 * smoothstep(0.55, 0.6, fbm(m * 3.0 + 7.0));
        vec3 pc = p.rgb * craq * (0.84 + 0.14 * glowLow + ray * 0.2) * (1.0 + uHover.z * (h * 0.2 - 0.14));
        vec3 col = mix(wall, pc * 0.98, a);
        gl_FragColor = vec4(max(fogged(col, length(cameraPosition - vW) * 0.5), 0.0), 1.0);
      }`,
  });
}

/** Piso de mármore polido: mistura a pedra com o reflexo real da cena. */
export const floorShader = {
  name: 'PisoPolido',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uTime: { value: 0 },
    uFogColor: { value: FOG.color },
    uFogDensity: { value: FOG.density },
    uL0: { value: new THREE.Vector4() },
    uL1: { value: new THREE.Vector4() },
    uL2: { value: new THREE.Vector4() },
    uL3: { value: new THREE.Vector4() },
    uFlick: { value: 1 },
    uSeal: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main(){
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */ `
    ${COMMON}
    uniform sampler2D tDiffuse; uniform vec4 uL0; uniform vec4 uL1; uniform vec4 uL2; uniform vec4 uL3; uniform float uFlick; uniform float uSeal;
    varying vec4 vUv; varying vec3 vW;
    float pool(vec4 L){ vec3 d = L.xyz - vW; float q = dot(d, d); return L.w * max(L.y, 0.2) / (1.0 + q * 0.5) / (0.6 + sqrt(q)); }
    void main(){
      vec2 p = vW.xz;
      // opus sectile: xadrez em diagonal com losangos e filetes de ouro
      vec2 q = vec2(p.x + p.y, p.x - p.y) * 0.5; vec2 id = floor(q); vec2 f = fract(q) - 0.5;
      float chk = mod(id.x + id.y, 2.0);
      float veins = fbm(p * 2.3 + id * 3.7) * 0.6 + fbm(p * 9.0) * 0.4;
      vec3 dark = vec3(0.018, 0.007, 0.006); vec3 lightc = vec3(0.07, 0.048, 0.032);
      vec3 stone = mix(dark, lightc, chk) * (0.55 + 0.9 * veins);
      float dia = step(abs(f.x) + abs(f.y), 0.2);
      stone = mix(stone, mix(vec3(0.012, 0.03, 0.022), vec3(0.06, 0.012, 0.012), chk) * (0.6 + veins), dia);
      float line = smoothstep(0.47, 0.492, max(abs(f.x), abs(f.y)));
      stone = mix(stone, vec3(0.3, 0.2, 0.06), line * 0.7);
      float lit = 0.1 + (pool(uL0) + pool(uL1) + pool(uL2) + pool(uL3)) * uFlick;
      vec3 V = normalize(cameraPosition - vW);
      float fres = pow(clamp(1.0 - V.y, 0.0, 1.0), 3.0);
      vec4 uvp = vUv; uvp.xy += (vec2(vnoise(p * 6.0), vnoise(p * 6.0 + 9.0)) - 0.5) * 0.014 * uvp.w * (0.3 + 0.7 * (1.0 - line));
      vec3 refl = texture2DProj(tDiffuse, uvp).rgb;
      vec3 col = stone * lit * 1.8 + refl * (0.3 + 0.7 * fres) * (0.6 + 0.4 * veins);
      col += vec3(1.0, 0.78, 0.4) * uSeal * 0.5 * exp(-dot(p - vec2(0.0, -1.0), p - vec2(0.0, -1.0)) * 0.12);
      gl_FragColor = vec4(max(fogged(col, length(cameraPosition - vW)), 0.0), 1.0);
    }`,
};

/** Véu de incenso / feixe de luz com ruído que se move. */
export function hazeMaterial(color: number, opacity: number, scale: [number, number], drift: [number, number], shaped = 0) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uFogColor: { value: FOG.color },
      uFogDensity: { value: FOG.density },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uScale: { value: new THREE.Vector2(scale[0], scale[1]) },
      uDrift: { value: new THREE.Vector2(drift[0], drift[1]) },
      uShape: { value: shaped },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      ${COMMON}
      uniform vec3 uColor; uniform float uOpacity; uniform vec2 uScale; uniform vec2 uDrift; uniform float uShape;
      varying vec2 vUv; varying vec3 vW;
      void main(){
        float n = fbm(vUv * uScale + uDrift * uTime);
        float edge = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
        float a;
        if (uShape > 0.5) { // feixe: forte na origem (v=1), some na ponta
          a = edge * edge * pow(clamp(vUv.y, 0.0001, 1.0), 1.3) * (0.45 + 0.9 * n);
        } else {
          a = edge * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.5, vUv.y) * smoothstep(0.3, 0.8, n);
        }
        float near = smoothstep(0.4, 2.5, length(cameraPosition - vW));
        gl_FragColor = vec4(uColor * a * uOpacity * near, 1.0);
      }`,
  });
}

/** Chamas das velas votivas: um ponto por vela, cada uma tremulando no seu ritmo. */
export function flameMaterial(map: THREE.Texture) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uMap: { value: map }, uScale: { value: 600 }, uLean: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aSeed; attribute float aSize; uniform float uTime; uniform float uScale; uniform float uLean; varying float vF;
      void main(){
        float n = sin(uTime * 11.0 + aSeed * 37.0) * 0.5 + sin(uTime * 23.0 + aSeed * 91.0) * 0.5;
        vF = 0.85 + 0.15 * n;
        vec3 p = position; p.x += n * 0.004 + uLean;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * 1.7 * (1.0 + 0.16 * n) * uScale / max(-mv.z, 0.1);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; varying float vF;
      void main(){ float x = (gl_PointCoord.x - 0.5) * 2.0 + 0.5; if (x < 0.0 || x > 1.0) discard; vec2 uv = vec2(x, 1.0 - gl_PointCoord.y); vec4 c = texture2D(uMap, uv); gl_FragColor = vec4(c.rgb * c.a * vF * 0.9, 1.0); }`,
  });
}
