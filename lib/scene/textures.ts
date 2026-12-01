import * as THREE from 'three';

// Texturas desenhadas em canvas: mosaico dourado, mármore, afrescos e brilhos.

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function tex(c: HTMLCanvasElement, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function goldMosaic(repeat: [number, number] = [3, 2], seed = 7) {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(seed);
  g.fillStyle = '#6b4a10';
  g.fillRect(0, 0, S, S);
  const n = 64;
  const t = S / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const l = 40 + r() * 20;
      const h = 36 + r() * 9;
      g.fillStyle = `hsl(${h} ${66 + r() * 20}% ${l}%)`;
      const j = r() * 0.9;
      g.fillRect(x * t + 0.6 + j, y * t + 0.6 + j, t - 1.5, t - 1.5);
      if (r() > 0.95) {
        g.fillStyle = 'rgba(255,240,190,.5)';
        g.fillRect(x * t + 2, y * t + 2, t - 4, t - 4);
      }
    }
  }
  return tex(c, repeat);
}

/** Mosaico lápis-lazúli com estrelas douradas: o céu atrás dos santos. */
export function lapisMosaic(repeat: [number, number] = [6, 2]) {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(17);
  g.fillStyle = '#050c1c';
  g.fillRect(0, 0, S, S);
  const n = 64;
  const t = S / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      g.fillStyle = `hsl(${214 + r() * 12} ${50 + r() * 22}% ${11 + r() * 10}%)`;
      const j = r() * 0.9;
      g.fillRect(x * t + 0.6 + j, y * t + 0.6 + j, t - 1.5, t - 1.5);
    }
  }
  // estrelas de oito pontas feitas de tesselas douradas
  const star = (cx: number, cy: number, k: number) => {
    const cells = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    cells.slice(0, k).forEach(([dx, dy]) => {
      g.fillStyle = `hsl(${40 + r() * 8} 80% ${52 + r() * 18}%)`;
      g.fillRect(((cx + dx + n) % n) * t + 1, ((cy + dy + n) % n) * t + 1, t - 2, t - 2);
    });
  };
  for (let y = 4; y < n; y += 16) {
    for (let x = 4; x < n; x += 16) {
      star(x + ((y / 16) % 2) * 8, y, 13);
      star(x + 8 - ((y / 16) % 2) * 8, y + 8, 5);
    }
  }
  return tex(c, repeat);
}

export function apseBand() {
  const W = 1024;
  const H = 64;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#5c1014';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#e0b44e';
  g.fillRect(0, 0, W, 7);
  g.fillRect(0, H - 7, W, 7);
  for (let x = 32; x < W; x += 64) {
    g.fillStyle = '#f0cd72';
    g.fillRect(x - 3, 16, 6, 32);
    g.fillRect(x - 12, 26, 24, 6);
    g.beginPath();
    g.arc(x + 32, H / 2, 5, 0, 7);
    g.fill();
  }
  return tex(c, [8, 1]);
}

export function domeTexture() {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const r = rng(11);
  const grad = g.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S / 2);
  grad.addColorStop(0, '#f6d67a');
  grad.addColorStop(0.35, '#c8922a');
  grad.addColorStop(0.7, '#14305e');
  grad.addColorStop(1, '#0a1a38');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  g.translate(S / 2, S / 2);
  // estrelas
  for (let i = 0; i < 420; i++) {
    const a = r() * Math.PI * 2;
    const d = S * (0.3 + r() * 0.2);
    g.fillStyle = `rgba(255,225,150,${0.35 + r() * 0.6})`;
    g.beginPath();
    g.arc(Math.cos(a) * d, Math.sin(a) * d, 0.8 + r() * 2.2, 0, 7);
    g.fill();
  }
  // raios
  for (let i = 0; i < 24; i++) {
    g.rotate((Math.PI * 2) / 24);
    g.fillStyle = i % 2 ? 'rgba(255,236,170,.5)' : 'rgba(120,60,10,.35)';
    g.beginPath();
    g.moveTo(0, 60);
    g.lineTo(9, 0.26 * S);
    g.lineTo(-9, 0.26 * S);
    g.fill();
  }
  g.strokeStyle = '#f3d27a';
  g.lineWidth = 7;
  [0.13, 0.27, 0.29, 0.485].forEach((k) => {
    g.beginPath();
    g.arc(0, 0, S * k, 0, 7);
    g.stroke();
  });
  // cruz central
  g.fillStyle = '#5a0f14';
  g.beginPath();
  g.arc(0, 0, S * 0.115, 0, 7);
  g.fill();
  g.fillStyle = '#f7dd92';
  g.fillRect(-9, -70, 18, 140);
  g.fillRect(-52, -30, 104, 18);
  return tex(c);
}

export function marbleFloor() {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const r = rng(3);
  const n = 4;
  const t = S / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dark = (x + y) % 2 === 0;
      g.fillStyle = dark ? '#2a1612' : '#6d5a44';
      g.fillRect(x * t, y * t, t, t);
      // losango interno
      g.save();
      g.translate(x * t + t / 2, y * t + t / 2);
      g.rotate(Math.PI / 4);
      g.fillStyle = dark ? '#4d1d18' : '#8a7458';
      g.fillRect(-t * 0.25, -t * 0.25, t * 0.5, t * 0.5);
      g.restore();
      g.strokeStyle = 'rgba(210,170,90,.55)';
      g.lineWidth = 3;
      g.strokeRect(x * t + 1.5, y * t + 1.5, t - 3, t - 3);
    }
  }
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = `rgba(${r() > 0.5 ? '255,240,220' : '0,0,0'},${0.04 + r() * 0.08})`;
    g.lineWidth = 0.6 + r() * 1.6;
    g.beginPath();
    let x = r() * S;
    let y = r() * S;
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (r() - 0.5) * 120;
      y += (r() - 0.5) * 120;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return tex(c, [10, 11]);
}

export function verdeAntico() {
  const [c, g] = canvas(256, 512);
  const r = rng(21);
  g.fillStyle = '#2a0f10';
  g.fillRect(0, 0, 256, 512);
  // pórfiro: grão fino claro sobre fundo vinho-escuro
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = `rgba(${150 + r() * 90},${90 + r() * 70},${90 + r() * 60},${0.05 + r() * 0.16})`;
    g.fillRect(r() * 256, r() * 512, 1 + r() * 2.2, 1 + r() * 2.2);
  }
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = `rgba(230,200,180,${0.04 + r() * 0.07})`;
    g.lineWidth = 0.5 + r() * 1.2;
    g.beginPath();
    let x = r() * 256;
    let y = r() * 512;
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (r() - 0.5) * 60;
      y += r() * 90;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return tex(c, [2, 1]);
}

/** Parede de afresco: reboco quente com faixas ornamentais douradas e cruzes. */
export function frescoWall(base = '#3b1a14', accent = '#16305c') {
  const W = 1024;
  const H = 1024;
  const [c, g] = canvas(W, H);
  const r = rng(5);
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, accent);
  grad.addColorStop(0.42, accent);
  grad.addColorStop(0.44, base);
  grad.addColorStop(1, '#1d0d0a');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '255,220,170' : '0,0,0'},${r() * 0.05})`;
    g.fillRect(r() * W, r() * H, 2 + r() * 26, 1 + r() * 8);
  }
  const band = (y: number, h: number) => {
    g.fillStyle = '#6e1418';
    g.fillRect(0, y, W, h);
    g.fillStyle = '#d7a640';
    g.fillRect(0, y, W, 5);
    g.fillRect(0, y + h - 5, W, 5);
    const step = h * 1.4;
    for (let x = step / 2; x < W; x += step) {
      g.save();
      g.translate(x, y + h / 2);
      g.rotate(Math.PI / 4);
      g.strokeStyle = '#e6bd5c';
      g.lineWidth = 4;
      g.strokeRect(-h * 0.24, -h * 0.24, h * 0.48, h * 0.48);
      g.restore();
      g.fillStyle = '#f0cd72';
      g.fillRect(x - 2.5, y + h * 0.3, 5, h * 0.4);
      g.fillRect(x - h * 0.2, y + h * 0.5 - 2.5, h * 0.4, 5);
    }
  };
  band(H * 0.4, 70);
  band(H * 0.82, 46);
  // estrelas na faixa superior
  for (let i = 0; i < 130; i++) {
    g.fillStyle = `rgba(245,214,130,${0.3 + r() * 0.6})`;
    g.beginPath();
    g.arc(r() * W, r() * H * 0.38, 1 + r() * 2.4, 0, 7);
    g.fill();
  }
  return tex(c, [3, 1]);
}

export function starCeiling() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = rng(9);
  g.fillStyle = '#0b1b3d';
  g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(215,166,64,.8)';
  g.lineWidth = 6;
  g.strokeRect(3, 3, S - 6, S - 6);
  for (let i = 0; i < 46; i++) {
    const x = 24 + r() * (S - 48);
    const y = 24 + r() * (S - 48);
    const s = 3 + r() * 6;
    g.fillStyle = `rgba(245,214,130,${0.5 + r() * 0.5})`;
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const d = k % 2 ? s * 0.38 : s;
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.fill();
  }
  return tex(c, [5, 7]);
}

export function parapetTexture() {
  const W = 2048;
  const H = 256;
  const [c, g] = canvas(W, H);
  const r = rng(13);
  g.fillStyle = '#d8cbb4';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '80,60,40'},${r() * 0.07})`;
    g.fillRect(r() * W, r() * H, 4 + r() * 60, 1 + r() * 5);
  }
  g.fillStyle = '#b8892c';
  g.fillRect(0, 0, W, 16);
  g.fillRect(0, H - 14, W, 14);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (W / n);
    g.strokeStyle = '#a3761f';
    g.lineWidth = 5;
    g.strokeRect(x - 92, 38, 184, H - 78);
    g.beginPath();
    g.arc(x, H / 2, 58, 0, 7);
    g.stroke();
    g.fillStyle = '#7a1519';
    g.fillRect(x - 7, H / 2 - 42, 14, 84);
    g.fillRect(x - 32, H / 2 - 20, 64, 13);
  }
  return tex(c);
}

export function glow(inner = 'rgba(255,214,130,1)', mid = 'rgba(255,170,60,.35)') {
  const S = 256;
  const [c, g] = canvas(S, S);
  const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.3, mid);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  return tex(c);
}

export function flame() {
  const [c, g] = canvas(64, 128);
  const grad = g.createRadialGradient(32, 84, 2, 32, 76, 46);
  grad.addColorStop(0, 'rgba(255,255,235,1)');
  grad.addColorStop(0.25, 'rgba(255,214,120,.95)');
  grad.addColorStop(0.6, 'rgba(255,130,30,.35)');
  grad.addColorStop(1, 'rgba(255,90,0,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(32, 4);
  g.bezierCurveTo(60, 60, 54, 118, 32, 122);
  g.bezierCurveTo(10, 118, 4, 60, 32, 4);
  g.fill();
  return tex(c);
}

export function rayTexture() {
  const [c, g] = canvas(64, 512);
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(255,232,170,.85)');
  grad.addColorStop(0.5, 'rgba(255,214,140,.28)');
  grad.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 512);
  const side = g.createLinearGradient(0, 0, 64, 0);
  side.addColorStop(0, 'rgba(0,0,0,1)');
  side.addColorStop(0.5, 'rgba(0,0,0,0)');
  side.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = side;
  g.fillRect(0, 0, 64, 512);
  return tex(c);
}

export function bookshelf() {
  const W = 512;
  const H = 768;
  const [c, g] = canvas(W, H);
  const r = rng(31);
  g.fillStyle = '#1c0f08';
  g.fillRect(0, 0, W, H);
  const rows = 5;
  const rh = H / rows;
  const cols = ['#4e1014', '#12264a', '#243a22', '#5c4416', '#33210f', '#3c1830', '#6a2c14', '#2a2a30'];
  for (let y = 0; y < rows; y++) {
    let x = 14;
    while (x < W - 22) {
      const w = 10 + r() * 16;
      const h = rh * (0.6 + r() * 0.28);
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.fillRect(x, (y + 1) * rh - 14 - h, w, h);
      g.fillStyle = 'rgba(214,170,84,.7)';
      g.fillRect(x + 2, (y + 1) * rh - 14 - h * 0.82, w - 4, 2);
      g.fillRect(x + 2, (y + 1) * rh - 14 - h * 0.2, w - 4, 2);
      x += w + 2;
    }
    g.fillStyle = '#3d2412';
    g.fillRect(0, (y + 1) * rh - 14, W, 14);
  }
  g.strokeStyle = '#4a2c16';
  g.lineWidth = 18;
  g.strokeRect(0, 0, W, H);
  return tex(c);
}

export function bookPages() {
  const W = 512;
  const H = 320;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#f1e2bd';
  g.fillRect(0, 0, W, H);
  const sh = g.createLinearGradient(W / 2 - 40, 0, W / 2 + 40, 0);
  sh.addColorStop(0, 'rgba(90,60,20,0)');
  sh.addColorStop(0.5, 'rgba(90,60,20,.5)');
  sh.addColorStop(1, 'rgba(90,60,20,0)');
  g.fillStyle = sh;
  g.fillRect(W / 2 - 40, 0, 80, H);
  for (let p = 0; p < 2; p++) {
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i === 0 ? '#8a1a1e' : 'rgba(50,30,14,.75)';
      const x0 = p ? W / 2 + 28 : 26;
      g.fillRect(x0, 34 + i * 29, 190 - ((i * 37) % 60), i === 0 ? 9 : 5);
    }
  }
  return tex(c);
}

/** Anel da roda do calendário com rótulos. */
export function wheelRing(labels: string[], inner: number, color: string, ink: string) {
  const S = 1024;
  const [c, g] = canvas(S, S);
  g.translate(S / 2, S / 2);
  g.fillStyle = color;
  g.beginPath();
  g.arc(0, 0, S / 2 - 4, 0, 7);
  g.arc(0, 0, (S / 2) * inner, 0, 7, true);
  g.fill('evenodd');
  g.strokeStyle = ink;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(0, 0, S / 2 - 8, 0, 7);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, (S / 2) * inner + 5, 0, 7);
  g.stroke();
  const n = labels.length;
  const mid = (S / 2) * (1 + inner) * 0.5;
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${Math.round((S / 2) * (1 - inner) * 0.42)}px Georgia, serif`;
  for (let i = 0; i < n; i++) {
    g.save();
    g.rotate((i / n) * Math.PI * 2);
    g.fillRect(-1.5, -S / 2 + 10, 3, (S / 2) * (1 - inner) - 18);
    g.rotate(Math.PI / n);
    g.translate(0, -mid);
    g.fillText(labels[i], 0, 0);
    g.restore();
  }
  return tex(c);
}

export function wheelCore() {
  const S = 512;
  const [c, g] = canvas(S, S);
  g.translate(S / 2, S / 2);
  const grad = g.createRadialGradient(0, 0, 10, 0, 0, S / 2);
  grad.addColorStop(0, '#fbe6a2');
  grad.addColorStop(1, '#b07d1e');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, S / 2 - 4, 0, 7);
  g.fill();
  for (let i = 0; i < 16; i++) {
    g.rotate(Math.PI / 8);
    g.fillStyle = 'rgba(110,20,24,.5)';
    g.beginPath();
    g.moveTo(0, 96);
    g.lineTo(10, S / 2 - 14);
    g.lineTo(-10, S / 2 - 14);
    g.fill();
  }
  g.fillStyle = '#6e1418';
  g.fillRect(-13, -84, 26, 168);
  g.fillRect(-62, -40, 124, 26);
  return tex(c);
}

export function cloth(color = '#6e1418') {
  const [c, g] = canvas(256, 256);
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#e0b44e';
  g.lineWidth = 8;
  g.strokeRect(14, 14, 228, 228);
  g.fillStyle = '#e8c468';
  g.fillRect(118, 60, 20, 136);
  g.fillRect(80, 96, 96, 20);
  return tex(c);
}

export function breadTop() {
  const [c, g] = canvas(256, 256);
  const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  grad.addColorStop(0, '#d9a868');
  grad.addColorStop(1, '#a4672e');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(90,50,16,.75)';
  g.lineWidth = 7;
  g.strokeRect(78, 78, 100, 100);
  g.beginPath();
  g.moveTo(128, 78);
  g.lineTo(128, 178);
  g.moveTo(78, 128);
  g.lineTo(178, 128);
  g.stroke();
  return tex(c);
}

export function dustSprite() {
  return glow('rgba(255,236,190,1)', 'rgba(255,210,140,.25)');
}

/** Passadeira da nave: campo vinho com cercadura e medalhões de ouro. */
export function carpet() {
  const W = 256;
  const H = 512;
  const [c, g] = canvas(W, H);
  const r = rng(41);
  g.fillStyle = '#3a080c';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '255,200,150' : '0,0,0'},${r() * 0.07})`;
    g.fillRect(r() * W, r() * H, 1.5, 1.5);
  }
  g.strokeStyle = '#b98a2c';
  g.lineWidth = 6;
  g.strokeRect(14, -10, W - 28, H + 20);
  g.lineWidth = 2;
  g.strokeRect(26, -10, W - 52, H + 20);
  for (let y = 0; y < H; y += 128) {
    g.save();
    g.translate(W / 2, y + 64);
    g.rotate(Math.PI / 4);
    g.strokeStyle = '#c99a38';
    g.lineWidth = 4;
    g.strokeRect(-34, -34, 68, 68);
    g.fillStyle = '#16305c';
    g.fillRect(-22, -22, 44, 44);
    g.rotate(-Math.PI / 4);
    g.fillStyle = '#e0b44e';
    g.fillRect(-3, -17, 6, 34);
    g.fillRect(-12, -6, 24, 6);
    g.restore();
    for (const x of [44, W - 44]) {
      g.fillStyle = '#b98a2c';
      g.fillRect(x - 5, y + 123, 10, 10);
    }
  }
  return tex(c, [1, 6]);
}

/** Cortina: veludo vinho com barra bordada. */
export function curtain() {
  const W = 256;
  const H = 512;
  const [c, g] = canvas(W, H);
  const grad = g.createLinearGradient(0, 0, W, 0);
  for (let i = 0; i <= 8; i++) grad.addColorStop(i / 8, i % 2 ? '#5a0d12' : '#2c0507');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#b98a2c';
  g.fillRect(0, H - 54, W, 8);
  g.fillRect(0, H - 14, W, 6);
  for (let x = 20; x < W; x += 40) {
    g.fillRect(x - 3, H - 42, 6, 24);
    g.fillRect(x - 10, H - 34, 20, 6);
  }
  return tex(c);
}
