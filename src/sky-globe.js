/* The astrolabe's sun and moon, drawn as spheres.
   The pictures are NASA's (SDO/HMI photosphere, LRO near side). A WebGL disc
   solves the sphere: the sun gets its limb darkening back, and the moon is lit
   by a directional sun so the terminator is the real one. Sizes stay with the
   caller (angular diameter). If WebGL is missing, the pictures stay as they are. */

/** Unit light direction in view space. +Z faces the camera (full moon).
    `toSunDeg` is the SVG angle of the sun from the moon (y grows downward). */
export function moonLightDir(illumination, toSunDeg) {
  const k = Math.max(0, Math.min(1, Number(illumination) || 0));
  const i = Math.acos(Math.max(-1, Math.min(1, 2 * k - 1)));
  const a = (Number(toSunDeg) || 0) * Math.PI / 180;
  const s = Math.sin(i);
  return [s * Math.cos(a), -s * Math.sin(a), Math.cos(i)];
}

const VERT = `attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
const FRAG = `precision mediump float; varying vec2 vUv; uniform sampler2D uTex; uniform vec3 uLight; uniform float uSun; uniform float uRot; uniform float uMap;
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) { gl_FragColor = vec4(0.0); return; }
  float z = sqrt(max(0.0, 1.0 - r2));
  vec3 n = vec3(p, z);
  vec2 uv = vUv;
  if (uMap > 0.5) {
    float lon = atan(n.x, n.z) + uRot;
    float lat = asin(clamp(n.y, -1.0, 1.0));
    uv = vec2(lon * 0.15915494 + 0.5, lat * 0.31830989 + 0.5);
  } else if (abs(uRot) > 0.00001) {
    /* Sun and moon photographs are one face. A small turn samples that face on the sphere.
       The hidden side stays on the photographic limb instead of the empty corners. */
    float cs = cos(uRot);
    float sn = sin(uRot);
    vec3 s = vec3(n.x * cs + n.z * sn, n.y, -n.x * sn + n.z * cs);
    vec2 q = s.xy;
    if (s.z < 0.0) {
      float h = length(q);
      q = h > 0.001 ? q * (0.985 / h) : vec2(0.0);
    }
    uv = q * 0.5 + 0.5;
  }
  vec4 tex = texture2D(uTex, uv);
  vec3 albedo = tex.rgb;
  vec3 color;
  float seat = smoothstep(0.97, 0.999, r2);
  float aa = 1.0 - smoothstep(0.972, 1.0, r2);
  /* Planets: the photograph itself, limb-darkened. A map is sampled by latitude and longitude. */
  if (uSun > 1.5) {
    color = albedo * (0.42 + 0.58 * z);
    color *= 1.0 - seat * 0.08;
    gl_FragColor = vec4(color, aa * (uMap > 0.5 ? 1.0 : tex.a));
    return;
  }
  if (uSun > 0.5) {
    if (tex.a < 0.05 && uMap < 0.5) albedo = vec3(1.0, 0.72, 0.28);
    color = albedo * (0.40 + 0.60 * z);
  } else {
    if (tex.a < 0.05 && uMap < 0.5) albedo = vec3(0.45, 0.45, 0.42);
    float ndl = dot(n, uLight);
    float phase = smoothstep(-0.02, 0.12, ndl);
    color = albedo * (0.045 + 0.955 * phase);
  }
  color *= 1.0 - seat * 0.08;
  /* A hairline only. A wide fade blurs the photosphere and the craters. */
  gl_FragColor = vec4(color, aa);
}`;

let gl = null;
let prog = null;
let buf = null;
let sunTex = null;
let moonTex = null;
const tex = {};
let failed = false;
let boot = null;
const cache = { sun: '', sunKey: '', moonKey: '', moon: '' };
const planetCache = {};
let job = null;
let planetJob = null;
const PLANET_KINDS = ['mercury', 'venus', 'mars', 'jupiter'];
const SNAP = 512;
let snapCanvas = null;
let snapCtx = null;
let pixelBuf = null;

function compile(type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
  return sh;
}

function upload(img, repeatS = false) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeatS ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

function centerSquare(img) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const side = Math.min(w, h);
  if (!(side > 0) || Math.abs(w - h) < 2) return img;
  const c = document.createElement('canvas');
  c.width = side;
  c.height = side;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, side, side);
  return c;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(url));
    img.src = url;
  });
}

function ensure() {
  if (failed) return Promise.reject(new Error('webgl'));
  if (gl && sunTex && moonTex) return Promise.resolve();
  if (!boot) {
    boot = (async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 2048;
      gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: true, preserveDrawingBuffer: true });
      if (!gl) throw new Error('webgl');
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const base = document.baseURI || '';
      const [sunImg, moonImg] = await Promise.all([
        loadImage(new URL('sky/sun.png', base).href),
        loadImage(new URL('sky/moon.png', base).href)
      ]);
      sunTex = upload(sunImg);
      moonTex = upload(moonImg);
      tex.sun = sunTex;
      tex.moon = moonTex;
      await Promise.all(PLANET_KINDS.map(async name => {
        try { tex[name] = upload(await loadImage(new URL(`sky/${name}.png`, base).href), name === 'mercury'); }
        catch { /* the still NASA photograph stays on the plate */ }
      }));
      try { tex.jupiterMap = upload(await loadImage(new URL('sky/jupiter-globe.png', base).href), true); }
      catch { /* Jupiter keeps the disc photograph */ }
      try { tex.venusMap = upload(await loadImage(new URL('sky/venus-globe.png', base).href), true); }
      catch { /* Venus keeps the disc photograph */ }
      try { tex.marsMap = upload(await loadImage(new URL('sky/mars-globe.png', base).href), true); }
      catch { /* Mars keeps the disc photograph */ }
      try { tex.saturn = upload(centerSquare(await loadImage(new URL('sky/saturn.png', base).href))); }
      catch { /* Saturn keeps the still centre of the Cassini frame */ }
    })().catch(err => { failed = true; gl = null; throw err; });
  }
  return boot;
}

const MAP_TEX = { venus: 'venusMap', mars: 'marsMap', jupiter: 'jupiterMap' };
function mapBody(kind) {
  if (kind === 'mercury' && tex.mercury) return true;
  const key = MAP_TEX[kind];
  return !!(key && tex[key]);
}

function readSnap() {
  if (!snapCanvas) {
    snapCanvas = document.createElement('canvas');
    snapCanvas.width = SNAP;
    snapCanvas.height = SNAP;
    snapCtx = snapCanvas.getContext('2d');
    pixelBuf = new Uint8Array(SNAP * SNAP * 4);
  }
  gl.readPixels(0, 0, SNAP, SNAP, gl.RGBA, gl.UNSIGNED_BYTE, pixelBuf);
  const img = snapCtx.createImageData(SNAP, SNAP);
  const row = SNAP * 4;
  for (let y = 0; y < SNAP; y++) img.data.set(pixelBuf.subarray((SNAP - 1 - y) * row, (SNAP - y) * row), y * row);
  snapCtx.putImageData(img, 0, 0);
  return snapCanvas.toDataURL('image/png');
}

function draw(kind, illumination, toSunDeg, rotRad = 0) {
  const useMap = !!mapBody(kind);
  const size = useMap ? SNAP : gl.canvas.width;
  gl.viewport(0, 0, size, size);
  if (useMap) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, size, size); }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
  gl.activeTexture(gl.TEXTURE0);
  const body = (MAP_TEX[kind] && tex[MAP_TEX[kind]]) ? tex[MAP_TEX[kind]] : (tex[kind] || (kind === 'sun' ? sunTex : moonTex));
  gl.bindTexture(gl.TEXTURE_2D, body);
  const phased = kind !== 'sun' && kind !== 'moon' && illumination != null && illumination < 0.995;
  const light = (kind === 'moon' || phased) ? moonLightDir(illumination, toSunDeg) : [0, 0, 1];
  gl.uniform3f(gl.getUniformLocation(prog, 'uLight'), light[0], light[1], light[2]);
  gl.uniform1f(gl.getUniformLocation(prog, 'uSun'), kind === 'moon' || phased ? 0 : kind === 'sun' ? 1 : 2);
  const turn = useMap || kind === 'sun' || kind === 'moon' || kind === 'saturn';
  gl.uniform1f(gl.getUniformLocation(prog, 'uRot'), turn ? rotRad : 0);
  gl.uniform1f(gl.getUniformLocation(prog, 'uMap'), useMap ? 1 : 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  if (useMap) {
    gl.disable(gl.SCISSOR_TEST);
    const url = readSnap();
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    return url;
  }
  return gl.canvas.toDataURL('image/png');
}

function setHref(img, url) {
  if (!img) return;
  img.setAttribute('href', url);
  img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url);
  /* The globe PNG already has a one-pixel edge. The SVG mask is only for the square photo. */
  if (String(url).startsWith('data:')) img.removeAttribute('mask');
}

/** One sphere as a PNG data URL. Used by the plate and by checks. */
export async function renderSkyGlobe(kind, illumination = 1, toSunDeg = 0) {
  await ensure();
  return draw(kind, illumination, toSunDeg);
}

let sunMeridian0 = null;
function sunOffsetDeg(absDeg) {
  if (!Number.isFinite(absDeg)) return 0;
  if (sunMeridian0 == null) sunMeridian0 = absDeg;
  let d = absDeg - sunMeridian0;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}
function spinBucket(deg) {
  return (Math.round((Number(deg) || 0) / 0.01) * 0.01).toFixed(2);
}

/** Paint the sun and the moon images. Safe to call every frame: it only redraws
    when the moon's phase, the direction to the sun, or a visible turn has moved.
    The sun's turn is the Carrington change since the photograph was shown.
    The moon's turn is its optical libration. Both are read from the plate every second. */
export function paintSkyGlobes(sunEl, moonEl, illumination, toSunDeg) {
  if (failed || typeof document === 'undefined') return;
  const sunDeg = sunOffsetDeg(Number(sunEl?.dataset?.spin));
  const moonDeg = Number(moonEl?.dataset?.spin);
  const sunKey = spinBucket(sunDeg);
  const moonKey = `${Number(illumination).toFixed(2)}|${Math.round(Number(toSunDeg) || 0)}|${spinBucket(moonDeg)}`;
  const sunImg = sunEl?.querySelector?.('.si-sun-photo');
  const moonImg = moonEl?.querySelector?.('.si-moon-photo');
  const sunTag = `sun|${sunKey}`;
  if (cache.sun && cache.sunKey === sunKey && sunImg && sunImg.dataset.globe !== sunTag) {
    setHref(sunImg, cache.sun);
    sunImg.dataset.globe = sunTag;
  }
  if (cache.moon && cache.moonKey === moonKey && moonImg && moonImg.dataset.globe !== moonKey) {
    setHref(moonImg, cache.moon);
    moonImg.dataset.globe = moonKey;
    moonEl?.querySelector?.('.si-moon-shade')?.setAttribute('opacity', '0');
  }
  if (cache.sun && cache.sunKey === sunKey && cache.moon && cache.moonKey === moonKey) return;
  if (job) return;
  job = ensure().then(() => {
    if (!cache.sun || cache.sunKey !== sunKey) {
      cache.sunKey = sunKey;
      cache.sun = draw('sun', 1, 0, sunDeg * Math.PI / 180);
    }
    if (cache.moonKey !== moonKey) {
      cache.moonKey = moonKey;
      cache.moon = draw('moon', illumination, toSunDeg, (Number.isFinite(moonDeg) ? moonDeg : 0) * Math.PI / 180);
    }
    if (sunImg && cache.sun) { setHref(sunImg, cache.sun); sunImg.dataset.globe = sunTag; }
    if (moonImg && cache.moon) {
      setHref(moonImg, cache.moon);
      moonImg.dataset.globe = moonKey;
      moonEl?.querySelector?.('.si-moon-shade')?.setAttribute('opacity', '0');
    }
  }).catch(() => { failed = true; }).finally(() => { job = null; });
}

/** Mercury, Venus, Mars, Jupiter and Saturn as spheres. Mercury is the MESSENGER map.
    Venus (Magellan), Mars (Viking) and Jupiter (Cassini) are cylindrical NASA
    maps, sampled by latitude and longitude and turned by the IAU spin, which
    the plate writes every second. Saturn's ball is the centre of the Cassini
    frame, turned the same way; the rings are a separate ellipse and do not spin.
    The picture is redrawn when that angle, the lit fraction, or the direction
    of the sun has moved enough to see. */
export function paintPlanetGlobes(root) {
  if (failed || typeof document === 'undefined' || !root) return;
  const pending = [...root.querySelectorAll('image.si-planet-photo, image.si-saturn-globe')];
  if (!pending.length || planetJob) return;
  const jobs = pending.map(img => {
    const host = img.closest?.('[data-planet]');
    const name = host?.dataset.planet || /sky\/(mercury|venus|mars|jupiter|saturn)\.png/.exec(img.getAttribute('href') || '')?.[1];
    const illum = Number(host?.dataset.illum);
    const toSun = Number(host?.dataset.tosun);
    const spin = Number(host?.dataset.spin);
    const bucket = Number.isFinite(spin) ? (Math.round(spin / 0.01) * 0.01).toFixed(2) : '0';
    const mapped = name === 'mercury' || name === 'venus' || name === 'mars' || name === 'jupiter';
    const spinning = mapped || name === 'saturn';
    const key = `${name}|${Number.isFinite(illum) ? illum.toFixed(2) : 'full'}|${Number.isFinite(toSun) ? Math.round(toSun / 4) * 4 : 0}${spinning ? `|${bucket}` : ''}`;
    return { img, name, illum, toSun, spin, key };
  }).filter(job => job.name && job.img.dataset.globe !== job.key);
  if (!jobs.length) return;
  planetJob = ensure().then(() => {
    for (const item of jobs) {
      const mappedTex = MAP_TEX[item.name] && tex[MAP_TEX[item.name]];
      const have = tex[item.name] || mappedTex;
      if (!have) { item.img.dataset.globe = 'photo'; continue; }
      if (!planetCache[item.key]) {
        for (const key of Object.keys(planetCache)) if (key.startsWith(`${item.name}|`)) delete planetCache[key];
        const lit = Number.isFinite(item.illum) ? item.illum : 1;
        const rot = Number.isFinite(item.spin) ? item.spin * Math.PI / 180 : 0;
        planetCache[item.key] = draw(item.name, lit, Number.isFinite(item.toSun) ? item.toSun : 0, rot);
      }
      setHref(item.img, planetCache[item.key]);
      item.img.dataset.globe = item.key;
    }
  }).catch(() => {
    for (const item of jobs) if (item.img.dataset.globe !== item.key) item.img.dataset.globe = 'photo';
  }).finally(() => { planetJob = null; });
}
