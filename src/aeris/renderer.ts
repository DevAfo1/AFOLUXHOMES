// Single-pass WebGL 2 renderer for the AERIS endless dive.
// Every screen pixel is taken from the picture that shows there; two pictures
// blend only inside a 3% soft edge. The cost per pixel is constant.
import { PICTURES, COUNT, wrapIndex, aerisUrl, type AerisTier } from "@/data/aeris";

const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uBase;
uniform float uF;
uniform float uClose;
uniform float uTime;
uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform sampler2D uTex2;
uniform sampler2D uOld0;
uniform sampler2D uOld1;
uniform sampler2D uOld2;
uniform float uFade0;
uniform float uFade1;
uniform float uFade2;
uniform float uHas1;
uniform float uHas2;
uniform vec2 uSize0;
uniform vec2 uSize1;
uniform vec2 uSize2;
uniform float uSharp0;
uniform float uSharp1;
uniform float uSharp2;
uniform vec4 uWater0;
uniform vec4 uWater1;
uniform vec4 uWater2;
out vec4 fragColor;

vec3 texAt(sampler2D t, vec2 uv){
  return texture(t, clamp(uv, vec2(0.0), vec2(1.0)), -0.5).rgb;
}

// Still water breathes: fine horizontal ripples, a faint glint, fading out
// toward the picture's own edges so the joins stay exact.
vec3 samplePic(sampler2D t, sampler2D told, float fade, vec2 uv, vec4 w, float side){
  float glint = 0.0;
  if (w.w > 0.5) {
    float top = w.x;
    float hw = w.y + w.z * clamp((uv.y - top) / max(0.35, 1.0 - top), 0.0, 1.0);
    float dx = abs(uv.x - 0.5);
    float inY = smoothstep(top - 0.03, top + 0.01, uv.y);
    float inX = 1.0 - smoothstep(hw - 0.12, hw, dx);
    float edge = smoothstep(0.0, 0.05, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
    float amt = inY * inX * edge;
    float r = sin(uv.y * 200.0 + uTime * 1.15 + uv.x * 60.0)
            + 0.6 * sin(uv.y * 520.0 - uTime * 0.85 + uv.x * 25.0);
    uv.x += r * amt * (1.1 / max(side, 1.0));
    glint = amt * max(0.0, sin(uv.y * 300.0 - uTime * 1.7 + uv.x * 30.0)) * 0.03;
  }
  vec3 fresh = texAt(t, uv);
  if (fade >= 0.999) return fresh + glint;
  return mix(texAt(told, uv), fresh, fade) + glint;
}

vec3 sharpenPic(sampler2D t, vec2 uv, float s, vec2 texel){
  vec3 c = texAt(t, uv);
  vec3 a = texAt(t, uv + vec2(texel.x, 0.0));
  vec3 b = texAt(t, uv - vec2(texel.x, 0.0));
  vec3 d = texAt(t, uv + vec2(0.0, texel.y));
  vec3 e = texAt(t, uv - vec2(0.0, texel.y));
  vec3 avg = (a + b + d + e) * 0.25;
  vec3 mn = min(min(a, b), min(d, e));
  vec3 mx = max(max(a, b), max(d, e));
  return clamp(c + (c - avg) * s, mn, mx);
}

void main(){
  vec2 p = gl_FragCoord.xy - 0.5 * uRes;
  p.y = -p.y;
  float side0 = uBase * exp2(uF);
  float side1 = side0 * 0.5;
  float side2 = side0 * 0.25;
  vec2 uv0 = vec2(0.5) + p / side0;
  vec2 uv1 = vec2(0.5) + p / side1;
  vec2 uv2 = vec2(0.5) + p / side2;
  float m = max(abs(p.x), abs(p.y));
  float m1 = 1.0 - smoothstep(side1 * 0.47, side1 * 0.5, m);
  m1 = mix(m1, 1.0, uClose) * uHas1;
  float m2 = (1.0 - smoothstep(side2 * 0.47, side2 * 0.5, m)) * uHas2;

  vec3 c = samplePic(uTex0, uOld0, uFade0, uv0, uWater0, side0);
  if (m1 > 0.001) c = mix(c, samplePic(uTex1, uOld1, uFade1, uv1, uWater1, side1), m1);
  if (m2 > 0.001) c = mix(c, samplePic(uTex2, uOld2, uFade2, uv2, uWater2, side2), m2);

  if (m2 > 0.85 && uSharp2 > 0.01) c = sharpenPic(uTex2, uv2, uSharp2, 1.0 / uSize2);
  else if (m1 > 0.85 && uSharp1 > 0.01) c = sharpenPic(uTex1, uv1, uSharp1, 1.0 / uSize1);
  else if (uSharp0 > 0.01) c = sharpenPic(uTex0, uv0, uSharp0, 1.0 / uSize0);

  fragColor = vec4(c, 1.0);
}
`;

type EntryState = "idle" | "load" | "upload" | "mip1" | "mipRest" | "done" | "fail";

type Entry = {
  i: number;
  size: number;
  state: EntryState;
  tex: WebGLTexture | null;
  img: HTMLImageElement | null;
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
  strip: HTMLCanvasElement | null;
  rows: number;
  mipBand: number;
  dead?: boolean;
  lastUsed: number;
};

type Displayed = { entry: Entry; from: Entry | null; start: number };

const now = () => performance.now();

export type PreloadHandle = { promise: Promise<void> };

export class DiveRenderer {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private uSize: (WebGLUniformLocation | null)[] = [];
  private uSharp: (WebGLUniformLocation | null)[] = [];
  private uWater: (WebGLUniformLocation | null)[] = [];
  private entries = new Map<string, Entry>();
  private displayed = new Map<number, Displayed>();
  private loadQueue: Entry[] = [];
  private pending: Entry[] = [];
  private loading = { small: 0, mid: 0, sharp: 0 };
  private active: Entry | null = null;
  private white: WebGLTexture;
  private dpr = 1;
  private cssW = 1;
  private cssH = 1;
  private startTime = now();
  private lastTargets = 0;
  private k = 4;
  private preloadTotal = 0;
  private preloadDone = 0;
  private preloadStarted = false;
  private disposed = false;
  onProgress: ((p: number) => void) | null = null;
  onReady: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("WebGL 2 is not available");
    this.gl = gl;

    const vs = this.shader(gl.VERTEX_SHADER, VERT);
    const fs = this.shader(gl.FRAGMENT_SHADER, FRAG);
    const p = gl.createProgram()!;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) || "shader link failed");
    }
    this.program = p;
    gl.useProgram(p);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of [
      "uRes", "uBase", "uF", "uClose", "uTime",
      "uTex0", "uTex1", "uTex2", "uOld0", "uOld1", "uOld2",
      "uFade0", "uFade1", "uFade2", "uHas1", "uHas2",
      "uSize0", "uSize1", "uSize2", "uSharp0", "uSharp1", "uSharp2",
      "uWater0", "uWater1", "uWater2",
    ]) {
      this.u[name] = gl.getUniformLocation(p, name);
    }
    gl.uniform1i(this.u.uTex0, 0);
    gl.uniform1i(this.u.uTex1, 1);
    gl.uniform1i(this.u.uTex2, 2);
    gl.uniform1i(this.u.uOld0, 3);
    gl.uniform1i(this.u.uOld1, 4);
    gl.uniform1i(this.u.uOld2, 5);
    for (let s = 0; s < 3; s++) {
      this.uSize.push(gl.getUniformLocation(p, `uSize${s}`));
      this.uSharp.push(gl.getUniformLocation(p, `uSharp${s}`));
      this.uWater.push(gl.getUniformLocation(p, `uWater${s}`));
    }

    this.white = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([13, 20, 32, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.resize();
  }

  private shader(type: number, src: string): WebGLShader {
    const gl = this.gl;
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s) || "shader compile failed");
    }
    return s;
  }

  /** Load and upload the 512 px copies of all 33 pictures. */
  preload(): PreloadHandle {
    if (this.preloadStarted) return { promise: Promise.resolve() };
    this.preloadStarted = true;
    this.preloadTotal = COUNT;
    for (let i = 0; i < COUNT; i++) this.ensure(i, 512);
    return {
      promise: new Promise<void>((resolve) => {
        const started = now();
        const check = () => {
          if (this.disposed) return resolve();
          const done = this.preloadDone >= this.preloadTotal || now() - started > 20000;
          if (done) {
            resolve();
            return;
          }
          setTimeout(check, 120);
        };
        setTimeout(check, 120);
      }),
    };
  }

  get sharpSize(): AerisTier {
    const deviceWidth = this.canvas.width;
    const phone = typeof navigator !== "undefined" && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (deviceWidth > 1100 && !phone) return 4096;
    if (deviceWidth > 560) return 2048;
    return 1024;
  }

  resize(): { w: number; h: number } {
    const gl = this.gl;
    const rect = this.canvas.getBoundingClientRect();
    const cw = Math.max(1, Math.round(rect.width || window.innerWidth));
    const ch = Math.max(1, Math.round(rect.height || window.innerHeight));
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    while (dpr > 0.75 && cw * ch * dpr * dpr > 9_500_000) dpr -= 0.25;
    const w = Math.max(1, Math.round(cw * dpr));
    const h = Math.max(1, Math.round(ch * dpr));
    this.cssW = cw;
    this.cssH = ch;
    this.dpr = dpr;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    return { w: cw, h: ch };
  }

  get viewport() {
    return { cssW: this.cssW, cssH: this.cssH, dpr: this.dpr };
  }

  private spec(i: number, size: AerisTier): string {
    return `${i}:${size}`;
  }

  private ensure(i: number, size: AerisTier): Entry {
    const key = this.spec(i, size);
    const hit = this.entries.get(key);
    if (hit) {
      if (hit.state === "done") hit.lastUsed = now();
      return hit;
    }
    const e: Entry = {
      i, size, state: "idle", tex: null, img: null, canvas: null, ctx: null, strip: null, rows: 0, mipBand: 0, lastUsed: now(),
    };
    this.entries.set(key, e);
    this.loadQueue.push(e);
    return e;
  }

  private tierClass(size: number): keyof DiveRenderer["loading"] {
    return size >= 2048 ? "sharp" : size >= 1024 ? "mid" : "small";
  }

  /** Start image downloads with a small concurrency limit per tier. */
  private pumpLoads(): void {
    const limits = { small: 8, mid: 3, sharp: 3 };
    for (let n = 0; n < this.loadQueue.length; ) {
      const e = this.loadQueue[n];
      if (e.state !== "idle") {
        this.loadQueue.splice(n, 1);
        continue;
      }
      const tier = this.tierClass(e.size);
      if (this.loading[tier] >= limits[tier]) {
        n++;
        continue;
      }
      this.loadQueue.splice(n, 1);
      this.loading[tier]++;
      e.state = "load";
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        this.loading[tier]--;
        if (this.disposed || e.dead) return;
        e.img = img;
        if (e.state === "load" && !this.pending.includes(e)) this.pending.push(e);
      };
      img.onerror = () => {
        this.loading[tier]--;
        e.state = "fail";
        if (e.size === 512) this.finish(e);
      };
      img.src = aerisUrl(e.i, e.size as AerisTier);
    }
  }

  private nearestPending(): Entry | null {
    if (this.pending.length === 0) return null;
    let best: Entry | null = null;
    let bestD = Infinity;
    for (let n = 0; n < this.pending.length; n++) {
      const e = this.pending[n];
      if (e.state !== "load" || !e.img) continue;
      const d = Math.abs(((e.i - this.k + COUNT * 1.5) % COUNT) - COUNT * 0.5);
      const bias = e.size === 512 ? 0 : 1;
      if (d + bias < bestD) {
        bestD = d + bias;
        best = e;
      }
    }
    return best;
  }

  private begin(e: Entry): void {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    e.tex = tex;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    if (e.size >= 2048) {
      const c = document.createElement("canvas");
      c.width = e.size;
      c.height = e.size;
      const ctx = c.getContext("2d", { alpha: false });
      if (!ctx || !e.img) {
        e.state = "fail";
        return;
      }
      ctx.drawImage(e.img, 0, 0, e.size, e.size);
      e.canvas = c;
      e.ctx = ctx;
      const stripH = e.size >= 4096 ? 128 : 256;
      const strip = document.createElement("canvas");
      strip.width = e.size;
      strip.height = stripH;
      e.strip = strip;
      const levels = Math.floor(Math.log2(e.size)) + 1;
      gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, e.size, e.size);
      e.rows = 0;
      e.mipBand = 0;
      e.state = "upload";
      this.active = e;
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e.img!);
      gl.generateMipmap(gl.TEXTURE_2D);
      e.state = "done";
      this.finish(e);
    }
  }

  private finish(e: Entry): void {
    if (e.size === 512) {
      this.preloadDone++;
      this.onProgress?.(Math.min(1, this.preloadDone / this.preloadTotal));
      if (this.preloadDone >= this.preloadTotal) this.onReady?.();
    }
    e.canvas = null;
    e.ctx = null;
    e.strip = null;
    e.img = null;
    const idx = this.pending.indexOf(e);
    if (idx >= 0) this.pending.splice(idx, 1);
  }

  /** One upload step per frame: start a texture, or hand over one strip. */
  private pump(): void {
    const gl = this.gl;
    if (this.active) {
      const e = this.active;
      const strip = e.strip;
      const src = e.canvas;
      const sctx = strip?.getContext("2d", { alpha: false });
      if (!strip || !sctx || !src) {
        e.state = "fail";
        this.active = null;
        return;
      }
      gl.bindTexture(gl.TEXTURE_2D, e.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

      if (e.state === "upload") {
        const stripH = e.size >= 4096 ? 128 : 256;
        const rows = Math.min(stripH, e.size - e.rows);
        sctx.drawImage(src, 0, e.rows, e.size, rows, 0, 0, e.size, rows);
        gl.texSubImage2D(
          gl.TEXTURE_2D, 0, 0, e.rows, e.size, rows,
          gl.RGBA, gl.UNSIGNED_BYTE, strip,
        );
        e.rows += rows;
        if (e.rows >= e.size) {
          // The half-size mip level is built in four bands on the next frames.
          const half = e.size >> 1;
          strip.width = half;
          strip.height = Math.max(1, half >> 2);
          e.mipBand = 0;
          e.state = "mip1";
        }
        return;
      }

      if (e.state === "mip1") {
        const half = e.size >> 1;
        const bandSrc = e.size >> 2;
        const bandDst = Math.max(1, half >> 2);
        const q = e.mipBand;
        sctx.drawImage(src, 0, q * bandSrc, e.size, bandSrc, 0, 0, half, bandDst);
        gl.texSubImage2D(
          gl.TEXTURE_2D, 1, 0, q * bandDst, half, bandDst,
          gl.RGBA, gl.UNSIGNED_BYTE, strip,
        );
        e.mipBand++;
        if (e.mipBand >= 4) e.state = "mipRest";
        return;
      }

      if (e.state === "mipRest") {
        const maxLevel = Math.floor(Math.log2(e.size));
        for (let level = 2; level <= maxLevel; level++) {
          const sz = Math.max(1, e.size >> level);
          strip.width = sz;
          strip.height = sz;
          const tctx = strip.getContext("2d", { alpha: false });
          if (!tctx) { e.state = "fail"; this.active = null; return; }
          tctx.drawImage(src, 0, 0, e.size, e.size, 0, 0, sz, sz);
          gl.texSubImage2D(
            gl.TEXTURE_2D, level, 0, 0, sz, sz,
            gl.RGBA, gl.UNSIGNED_BYTE, strip,
          );
        }
        e.state = "done";
        this.active = null;
        this.finish(e);
        return;
      }

      e.state = "fail";
      this.active = null;
      return;
    }
    this.pumpLoads();
    const next = this.nearestPending();
    if (!next) return;
    const idx = this.pending.indexOf(next);
    if (idx >= 0) this.pending.splice(idx, 1);
    this.begin(next);
  }

  private best(i: number): Entry | null {
    const sharp = this.sharpSize;
    for (const size of [sharp, 1024, 512] as AerisTier[]) {
      const e = this.entries.get(this.spec(i, size));
      if (e && e.state === "done" && e.tex && !e.dead) {
        e.lastUsed = now();
        return e;
      }
    }
    return null;
  }

  /** Current texture for a picture, and an older one fading out over 0.45 s. */
  private current(i: number): { entry: Entry; from: Entry | null; fade: number } | null {
    const best = this.best(i);
    if (!best) return null;
    const t = now();
    let rec = this.displayed.get(i);
    if (!rec || rec.entry.dead || rec.entry !== best) {
      const prev = rec && !rec.entry.dead && rec.entry.tex ? rec.entry : null;
      rec = prev && prev !== best
        ? { entry: best, from: prev, start: t }
        : { entry: best, from: null, start: 0 };
      this.displayed.set(i, rec);
    }
    if (rec.from && rec.from.tex && !rec.from.dead) {
      const p = Math.min(1, Math.max(0, (t - rec.start) / 450));
      if (p >= 1) {
        rec.from = null;
        return { entry: rec.entry, from: null, fade: 1 };
      }
      return { entry: rec.entry, from: rec.from, fade: p * p * (3 - 2 * p) };
    }
    rec.from = null;
    return { entry: rec.entry, from: null, fade: 1 };
  }

  private isPinned(e: Entry): boolean {
    for (const rec of this.displayed.values()) {
      if (rec.entry === e || rec.from === e) return true;
    }
    return false;
  }

  private drop(key: string, e: Entry): void {
    if (e === this.active || this.isPinned(e)) return;
    if (e.tex) this.gl.deleteTexture(e.tex);
    e.tex = null;
    e.dead = true;
    e.state = "fail";
    this.entries.delete(key);
    const pi = this.pending.indexOf(e);
    if (pi >= 0) this.pending.splice(pi, 1);
    const li = this.loadQueue.indexOf(e);
    if (li >= 0) this.loadQueue.splice(li, 1);
  }

  private updateTargets(k: number, speed: number): void {
    const t = now();
    if (t - this.lastTargets < 200) return;
    this.lastTargets = t;
    this.k = k;
    const dir = speed >= 0 ? 1 : -1;

    // Keep only display records for the three pictures in play.
    const live = new Set([wrapIndex(k), wrapIndex(k + 1), wrapIndex(k + 2)]);
    for (const i of [...this.displayed.keys()]) if (!live.has(i)) this.displayed.delete(i);

    // 1024 px copies: nine ahead, five behind, nearest first.
    for (let d = 0; d <= 9; d++) this.ensure(wrapIndex(k + d), 1024);
    for (let d = 1; d <= 5; d++) this.ensure(wrapIndex(k - d), 1024);

    // Sharp copies: on screen, next three in the direction of travel, one behind.
    if (Math.abs(speed) < 1.4) {
      const sharp = this.sharpSize;
      for (const j of [0, dir, dir * 2, dir * 3, -dir]) this.ensure(wrapIndex(k + j), sharp);
      // Keep at most five large textures alive.
      if (sharp === 4096) {
        const large = [...this.entries.values()].filter((e) => e.size === 4096 && e.state !== "fail");
        if (large.length > 5) {
          large.sort((a, b) => a.lastUsed - b.lastUsed);
          for (const e of large.slice(0, large.length - 5)) {
            this.drop(this.spec(e.i, 4096), e);
          }
        }
      }
      // Release sharp copies far from the view.
      const keep = sharp === 2048 ? 6 : 3;
      for (const [key, e] of [...this.entries]) {
        if (e.size < 2048 || e.state === "upload" || e.state === "mip1" || e.state === "mipRest") continue;
        const d = Math.abs(((e.i - k + COUNT * 1.5) % COUNT) - COUNT * 0.5);
        if (d > keep && now() - e.lastUsed > 4000) this.drop(key, e);
      }
    }
  }

  private water(i: number): [number, number, number, number] {
    const w = PICTURES[i].water;
    return w[0] > 0 ? [w[0], w[1], w[2], 1] : [0, 0, 0, 0];
  }

  draw(T: number, speed: number): void {
    if (this.disposed) return;
    const gl = this.gl;
    this.pump();
    const k = Math.floor(T);
    const f = T - k;
    this.updateTargets(k, speed);

    const pics = [wrapIndex(k), wrapIndex(k + 1), wrapIndex(k + 2)];
    const slots = pics.map((i) => this.current(i));
    if (!slots[0]) {
      gl.clearColor(0.051, 0.078, 0.125, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }
    const base = Math.max(gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.useProgram(this.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(this.u.uRes, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform1f(this.u.uBase, base);
    gl.uniform1f(this.u.uF, f);
    const closeT = Math.min(1, Math.max(0, (f - 0.72) / 0.28));
    gl.uniform1f(this.u.uClose, closeT * closeT * (3 - 2 * closeT));
    gl.uniform1f(this.u.uTime, (now() - this.startTime) / 1000);

    const sides = [base * Math.pow(2, f), base * Math.pow(2, f - 1), base * Math.pow(2, f - 2)];
    for (let s = 0; s < 3; s++) {
      const slot = slots[s];
      const tex = slot ? slot.entry.tex : this.white;
      const oldTex = slot?.from?.tex ? slot.from.tex : tex;
      gl.activeTexture(gl.TEXTURE0 + s);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.activeTexture(gl.TEXTURE3 + s);
      gl.bindTexture(gl.TEXTURE_2D, oldTex);
      const size = slot ? slot.entry.size : 512;
      const texSize = this.uSize[s];
      if (texSize) gl.uniform2f(texSize, size, size);
      const fadeLoc = this.u[`uFade${s}`];
      if (fadeLoc) gl.uniform1f(fadeLoc, slot ? slot.fade : 1);
      const cover = sides[s] / size;
      const strength = Math.min(1, Math.max(0, (cover - 0.7) / 0.7)) * 1.4;
      const sharpLoc = this.uSharp[s];
      if (sharpLoc) gl.uniform1f(sharpLoc, slot ? strength : 0);
      const w = this.water(pics[s]);
      const waterLoc = this.uWater[s];
      if (waterLoc) gl.uniform4f(waterLoc, w[0], w[1], w[2], w[3]);
    }
    gl.uniform1f(this.u.uHas1, slots[1] ? 1 : 0);
    gl.uniform1f(this.u.uHas2, slots[2] ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose(): void {
    this.disposed = true;
    const gl = this.gl;
    for (const [, e] of this.entries) {
      if (e.tex) gl.deleteTexture(e.tex);
    }
    this.entries.clear();
  }
}
