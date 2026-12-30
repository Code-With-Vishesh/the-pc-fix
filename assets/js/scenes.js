/* Real-time 3D: hero motherboard, hotspot board and service models (Three.js r128) */
(function () {
  const root = document.documentElement;
  const fail = () => root.classList.add('nowebgl');
  if (!window.THREE) return fail();
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl') || c.getContext('experimental-webgl'))) return fail(); }
  catch (e) { return fail(); }

  const T = THREE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 920px)').matches;
  const DPR = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const mat = (color, metal = .6, rough = .4, extra) => new T.MeshStandardMaterial(Object.assign({ color, metalness: metal, roughness: rough }, extra));
  const M = {
    chip: mat(0x151b2b, .55, .38), metal: mat(0xaab6cc, .95, .28), gold: mat(0xd6ab52, .95, .32),
    ram: mat(0x0c3b46, .4, .5), slot: mat(0x0a0d16, .3, .6), cap: mat(0x8d97ad, .9, .25),
    blue: mat(0x2563eb, .4, .3, { emissive: 0x1d4ed8, emissiveIntensity: .7 }),
    cyan: mat(0x22d3ee, .2, .4, { emissive: 0x22d3ee, emissiveIntensity: .9 }),
    violet: mat(0x7c3aed, .5, .35, { emissive: 0x4c1d95, emissiveIntensity: .7 }),
    body: mat(0x26324f, .75, .34)
  };
  const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent && parent.add(o); return o;
  };
  const cyl = (r, h, m, x, y, z, parent, seg = 20) => {
    const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); parent && parent.add(o); return o;
  };

  function environment(renderer) {
    const s = new T.Scene(); s.background = new T.Color(0x070b18);
    const panel = (c, x, y, z, w, h) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); };
    panel(0x3b82f6, -8, 3, 2, 5, 9); panel(0x8b5cf6, 8, 2, -2, 5, 9); panel(0xdbeafe, 0, 9, 1, 8, 4); panel(0x155e75, 0, -2, 9, 10, 2);
    const g = new T.PMREMGenerator(renderer), tex = g.fromScene(s, .04).texture; g.dispose(); return tex;
  }
  function lights(scene) {
    scene.add(new T.AmbientLight(0x8090c0, .22));
    const d = new T.DirectionalLight(0xffffff, .55); d.position.set(3, 6, 5); scene.add(d);
    const b = new T.PointLight(0x2563eb, 1.6, 30); b.position.set(-6, 3, 3); scene.add(b);
    const v = new T.PointLight(0xa855f7, 1.5, 30); v.position.set(6, 2, -3); scene.add(v);
  }
  function makeRenderer() {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(DPR); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; return r;
  }

  /* ---------- motherboard ---------- */
  // board is 8 x 5.4 units, lying in the XZ plane
  const W = 8, H = 5.4;
  function motherboard() {
    seed = 7;
    const g = new T.Group(), K = 128;
    const cv = document.createElement('canvas'), em = document.createElement('canvas');
    cv.width = em.width = W * K; cv.height = em.height = Math.round(H * K);
    const a = cv.getContext('2d'), e = em.getContext('2d');
    a.fillStyle = '#0b1a3a'; a.fillRect(0, 0, cv.width, cv.height);
    e.fillStyle = '#000'; e.fillRect(0, 0, em.width, em.height);
    const paths = [];
    for (let i = 0; i < 90; i++) {
      let x = rnd() * cv.width, y = rnd() * cv.height;
      const pts = [[x, y]];
      for (let k = 0; k < 3; k++) {
        const L = 40 + rnd() * 170, s = rnd() < .5 ? -1 : 1;
        if (k % 2) { const dy = rnd() < .5 ? -1 : 1; x += L * .5 * s; y += L * .5 * dy; }
        else if (i % 2) x += L * s; else y += L * s;
        pts.push([x, y]);
      }
      const bright = i < 26, lanes = 1 + Math.floor(rnd() * 4);
      for (let n = 0; n < lanes; n++) [a, e].forEach(c => {
        if (c === e && !bright) return;
        c.strokeStyle = c === e ? (i % 3 ? '#0e7490' : '#5b21b6') : '#1c3c73'; c.lineWidth = 3;
        c.beginPath(); pts.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](p[0] + n * 9, p[1] + n * 9)); c.stroke();
      });
      a.fillStyle = '#b9933f';
      [pts[0], pts[pts.length - 1]].forEach(p => { a.beginPath(); a.arc(p[0], p[1], 5, 0, 7); a.fill(); });
      if (bright) paths.push(pts);
    }
    a.fillStyle = '#7f95c4'; a.font = '600 22px monospace';
    a.fillText('THE PC FIX  •  PCF-2004  REV A', 40, cv.height - 26);
    const tex = new T.CanvasTexture(cv), glow = new T.CanvasTexture(em);
    tex.encoding = T.sRGBEncoding; tex.anisotropy = glow.anisotropy = 4;
    const top = mat(0xffffff, .35, .5, { map: tex, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: .9 });
    const edge = mat(0x0e2454, .5, .45);
    box(W, .14, H, [edge, edge, top, edge, edge, edge], 0, -.07, 0, g);

    const spots = {};
    const chip = (w, d, x, z, h = .16) => { const c = box(w, h, d, M.chip.clone(), x, h / 2, z, g); box(.07, .012, .07, M.metal, x - w / 2 + .1, h + .006, z - d / 2 + .1, g);
      for (let t = -w / 2 + .08; t < w / 2 - .04; t += .11) { box(.04, .03, .1, M.metal, x + t, .02, z + d / 2 + .04, g); box(.04, .03, .1, M.metal, x + t, .02, z - d / 2 - .04, g); } return c; };

    // CPU with glowing die
    box(1.75, .06, 1.75, mat(0x123a35, .5, .45), -.5, .03, -.35, g);
    const cpu = box(1.15, .14, 1.15, M.metal.clone(), -.5, .13, -.35, g);
    const die = box(.6, .03, .6, M.blue.clone(), -.5, .215, -.35, g);
    spots.cpu = { p: new T.Vector3(-.5, .25, -.35), mesh: [cpu, die] };
    const halo = new T.Mesh(new T.RingGeometry(.98, 1.02, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .7, side: T.DoubleSide }));
    halo.rotation.x = -Math.PI / 2; halo.position.set(-.5, .07, -.35); halo.scale.setScalar(1.28); g.add(halo);

    // RAM modules
    const ram = [];
    [1.55, 2.05].forEach(z => { box(2.7, .12, .18, M.slot, -1.4, .06, z, g);
      const s = box(2.55, .5, .07, M.ram.clone(), -1.4, .36, z, g); ram.push(s);
      for (let i = 0; i < 6; i++) box(.3, .26, .05, M.chip, -2.45 + i * .42, .4, z + .055, g);
      for (let i = 0; i < 40; i++) box(.03, .08, .09, M.gold, -2.6 + i * .062, .15, z, g); });
    spots.ram = { p: new T.Vector3(-1.4, .65, 1.8), mesh: ram };

    // M.2 SSD
    const ssd = box(2.1, .07, .62, M.ram.clone(), 1.75, .14, 1.75, g);
    [1.15, 1.75].forEach(x => box(.5, .09, .45, M.chip, x, .22, 1.75, g));
    box(.4, .09, .4, M.chip, 2.35, .22, 1.75, g); box(.16, .2, .72, M.slot, .65, .1, 1.75, g); cyl(.09, .1, M.gold, 2.75, .2, 1.75, g);
    spots.storage = { p: new T.Vector3(1.75, .35, 1.75), mesh: [ssd] };

    const bios = chip(.55, .46, 2.55, .35); spots.bios = { p: new T.Vector3(2.55, .25, .35), mesh: [bios] };
    const chg = chip(.62, .62, -2.85, -.45); spots.charge = { p: new T.Vector3(-2.85, .25, -.45), mesh: [chg] };

    // power section: inductors + capacitors
    const power = [];
    for (let i = 0; i < 4; i++) { power.push(box(.38, .28, .38, mat(0x4b5368, .7, .5), -2.7 + i * .5, .14, -1.95, g)); cyl(.13, .34, M.cap, -2.7 + i * .5, .17, -1.45, g); }
    spots.power = { p: new T.Vector3(-1.95, .4, -1.9), mesh: power };

    chip(1.0, 1.0, 1.35, -.15, .12); chip(.45, .45, .4, .75); chip(.7, .4, 1.9, -1.15); chip(.35, .35, -2.2, .65);
    // ports, heat pipe, fan
    [[-3.85, -1.5, .5], [-3.85, -.6, .6], [-3.85, .45, .42], [-3.85, 1.25, .42]].forEach(([x, z, d]) => box(.42, .3, d, M.metal, x, .15, z, g));
    box(.1, .06, .9, M.slot, -3.62, .03, 2.05, g);
    const curve = new T.CatmullRomCurve3([[-.5, .34, -.5], [.3, .42, -1.3], [1.2, .42, -1.85], [2.6, .42, -1.75]].map(p => new T.Vector3(...p)));
    g.add(new T.Mesh(new T.TubeGeometry(curve, 40, .1, 12), mat(0xb87333, .95, .3)));
    cyl(.82, .2, M.slot, 2.85, .12, -1.65, g, 40);
    const fan = new T.Group(); fan.position.set(2.85, .27, -1.65); g.add(fan);
    for (let i = 0; i < 9; i++) { const h = new T.Group(); h.rotation.y = i * Math.PI * 2 / 9; box(.52, .03, .16, M.body, .42, 0, 0, h).rotation.x = .5; fan.add(h); }
    cyl(.22, .12, M.metal, 0, 0, 0, fan);
    // tiny surface-mount parts
    const geo = new T.BoxGeometry(.11, .05, .055), inst = new T.InstancedMesh(geo, M.cap, small ? 140 : 300), o = new T.Object3D();
    for (let i = 0; i < inst.count; i++) { o.position.set((rnd() - .5) * 7.6, .03, (rnd() - .5) * 5); o.rotation.y = rnd() < .5 ? 0 : Math.PI / 2; o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }
    g.add(inst);
    [[-3.75, -2.45], [3.75, -2.45], [-3.75, 2.45], [3.75, 2.45], [.15, -2.35]].forEach(([x, z]) => cyl(.13, .02, M.gold, x, .01, z, g));

    // light pulses travelling along the traces
    const pulses = paths.slice(0, small ? 10 : 24).map((pts, i) => {
      const m = new T.Mesh(new T.SphereGeometry(.032, 8, 8), new T.MeshBasicMaterial({ color: i % 3 ? 0x67e8f9 : 0xc084fc }));
      g.add(m);
      return { m, v: pts.map(p => new T.Vector3(p[0] / K - W / 2, .04, p[1] / K - H / 2)), t: rnd() };
    });
    const update = t => {
      pulses.forEach(p => {
        const u = ((t * .22 + p.t) % 1) * (p.v.length - 1), i = Math.floor(u);
        p.m.position.lerpVectors(p.v[i], p.v[i + 1], u - i);
        p.m.visible = Math.abs(p.m.position.x) < W / 2 && Math.abs(p.m.position.z) < H / 2;
      });
      fan.rotation.y = t * 2.4;
      die.material.emissiveIntensity = .7 + Math.sin(t * 2) * .35;
      halo.material.opacity = .45 + Math.sin(t * 2) * .25;
      top.emissiveIntensity = .75 + Math.sin(t * 1.3) * .3;
    };
    return { group: g, spots, update };
  }

  /* ---------- shared loop for full-size views (pauses offscreen) ---------- */
  function view(host, setup) {
    let ctx;
    const boot = () => {
      const renderer = makeRenderer(), scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .1, 100);
      scene.environment = environment(renderer); lights(scene);
      host.prepend(renderer.domElement);
      const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
      const draw = setup({ scene, camera, renderer, host });
      size(); new ResizeObserver(() => { size(); draw(reduce ? 0 : performance.now() / 1000); renderer.render(scene, camera); }).observe(host);
      renderer.domElement.addEventListener('webglcontextlost', fail);
      ctx = { renderer, scene, camera, draw };
    };
    let visible = false, raf = 0;
    const loop = ms => { raf = 0; if (!visible || document.hidden) return; ctx.draw(ms / 1000); ctx.renderer.render(ctx.scene, ctx.camera); if (!reduce) raf = requestAnimationFrame(loop); };
    const kick = () => { if (visible && ctx && !raf) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (visible && !ctx) { try { boot(); } catch (e) { console.error(e); fail(); return; } }
      kick();
    }, { rootMargin: '100px' }).observe(host);
    document.addEventListener('visibilitychange', kick);
    host.addEventListener('redraw', kick);
  }

  /* ---------- hero ---------- */
  const hero = document.getElementById('hero3d');
  if (hero) view(hero, ({ scene, camera, renderer }) => {
    const mb = motherboard(), rig = new T.Group(); rig.add(mb.group); scene.add(rig);
    // floating foreground and background components
    const floaters = [];
    const spots = [[-4.6, 2.1, 1], [4.3, 2.6, -1.5], [4.6, -1.8, 1.5], [-3.8, -2.3, 2], [0, 3.1, -3], [-5, .2, -3]];
    spots.slice(0, small ? 3 : 6).forEach((p, i) => {
      const f = new T.Group();
      if (i % 3 === 0) { box(.7, .1, .7, M.chip, 0, 0, 0, f); box(.36, .02, .36, M.violet, 0, .07, 0, f); }
      else if (i % 3 === 1) { box(1.4, .36, .06, M.ram, 0, 0, 0, f); for (let k = 0; k < 4; k++) box(.24, .2, .04, M.chip, -.48 + k * .32, .02, .05, f); }
      else { box(.95, .06, .34, M.ram, 0, 0, 0, f); box(.3, .06, .24, M.chip, -.18, .06, 0, f); box(.14, .02, .3, M.gold, .44, .04, 0, f); }
      f.position.set(...p); f.userData = { y: p[1], k: i }; scene.add(f); floaters.push(f);
    });
    const n = small ? 180 : 520, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) pos.set([(rnd() - .5) * 24, (rnd() - .5) * 14, (rnd() - .5) * 14], i * 3);
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const dust = new T.Points(pg, new T.PointsMaterial({ color: 0x7dd3fc, size: .035, transparent: true, opacity: .7 })); scene.add(dust);

    let mx = 0, my = 0, sx = 0, sy = 0, t0;
    if (!small && !reduce) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    setTimeout(() => renderer.domElement.classList.add('on'), 60);
    return t => {
      if (t0 === undefined) t0 = t;
      const intro = reduce ? 1 : 1 - Math.pow(1 - Math.min((t - t0) / 2.6, 1), 3);
      const sc = Math.min(scrollY / innerHeight, 1.2);
      sx += (mx - sx) * .045; sy += (my - sy) * .045;
      mb.update(t);
      rig.rotation.set(.82 + sc * .35 + sy * .12, -.35 + Math.sin(t * .22) * .42 + sx * .25, .06);
      rig.position.y = Math.sin(t * .7) * .12 - (1 - intro) * 1.2 + sc * .6;
      rig.scale.setScalar((.84 + .16 * intro) * (1 - sc * .08));
      // keep the whole board in frame on narrow screens
      const dist = Math.max(14.2, 16.5 / camera.aspect);
      camera.position.set(sx * 1.4, .4 - sy, dist + (1 - intro) * 5); camera.lookAt(0, 0, 0);
      floaters.forEach(f => { const k = f.userData.k; f.position.y = f.userData.y + Math.sin(t * .6 + k) * .25; f.rotation.set(.6 + Math.sin(t * .3 + k) * .4, t * .18 + k, .25); });
      dust.rotation.y = t * .015 + sc * .3;
    };
  });

  /* ---------- hotspot board ---------- */
  const stage = document.getElementById('board3d');
  if (stage) view(stage, ({ scene, camera, host }) => {
    const mb = motherboard(); scene.add(mb.group);
    const beam = box(.04, .02, H, new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .8 }), 0, .62, 0, scene);
    const trail = box(.5, .005, H, new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .09 }), 0, .61, 0, scene);
    const buttons = [...document.querySelectorAll('.spot')], line = document.querySelector('.wire line'), wrap = document.querySelector('.board');
    let active = null; const look = new T.Vector3(), aim = new T.Vector3(), v = new T.Vector3();
    const select = key => {
      active = key;
      Object.entries(mb.spots).forEach(([k, s]) => s.mesh.forEach(m => {
        if (!m.userData.base) { m.material = m.material.clone(); m.userData.base = [m.material.emissive.getHex(), m.material.emissiveIntensity]; }
        m.material.emissive.setHex(k === key ? 0x0891b2 : m.userData.base[0]);
        m.material.emissiveIntensity = k === key ? 1 : m.userData.base[1];
      }));
      host.dispatchEvent(new Event('redraw'));
    };
    host.addEventListener('pick', e => select(e.detail));
    const current = document.querySelector('.parts button.on'); current && select(current.dataset.part);
    return t => {
      mb.update(t);
      beam.position.x = Math.sin(t * .6) * W / 2; trail.position.x = beam.position.x - Math.cos(t * .6) * .25;
      const p = active && mb.spots[active].p;
      aim.set(p ? p.x * .2 : 0, 0, p ? p.z * .2 : 0); look.lerp(aim, reduce ? 1 : .05);
      const z = Math.max(1.14, 1.55 / camera.aspect) * (p ? .96 : 1);
      camera.position.set(look.x, 8.6 * z, look.z + 6.2 * z); camera.lookAt(look); camera.updateMatrixWorld();
      buttons.forEach(b => {
        v.copy(mb.spots[b.dataset.part].p).project(camera);
        b.style.transform = `translate(${(v.x + 1) / 2 * host.clientWidth}px,${(1 - v.y) / 2 * host.clientHeight}px)`;
      });
      const card = document.querySelector('.parts button.on'), dot = active && document.querySelector(`.spot[data-part="${active}"]`);
      if (line && card && dot && innerWidth > 920) {
        const w = wrap.getBoundingClientRect(), a = dot.getBoundingClientRect(), c = card.getBoundingClientRect();
        line.setAttribute('x1', a.x + a.width / 2 - w.x); line.setAttribute('y1', a.y + a.height / 2 - w.y);
        line.setAttribute('x2', c.x - w.x); line.setAttribute('y2', c.y + c.height / 2 - w.y);
      } else if (line) ['x1', 'y1', 'x2', 'y2'].forEach(k => line.setAttribute(k, 0));
    };
  });
  const pick = key => {
    document.querySelectorAll('.parts button,.spot').forEach(b => { const on = b.dataset.part === key; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    stage.dispatchEvent(new CustomEvent('pick', { detail: key }));
  };
  document.querySelectorAll('.parts button,.spot').forEach(b => ['click', 'pointerenter', 'focus'].forEach(ev => b.addEventListener(ev, () => pick(b.dataset.part))));

  /* ---------- service models: one shared renderer copied into each card ---------- */
  const MODELS = {
    laptop(g) {
      box(3, .14, 2, M.body, 0, -.6, .3, g); box(2.6, .03, 1.2, M.ram, 0, -.51, .15, g);
      box(.45, .06, .45, M.blue, -.2, -.47, .1, g); for (let i = 0; i < 4; i++) box(.55, .03, .04, M.cyan, -.9 + i * .6, -.48, .5 - (i % 2) * .6, g);
      const lid = new T.Group(); lid.position.set(0, -.5, -.7); g.add(lid);
      box(3, 2, .1, M.body, 0, 1, 0, lid); box(2.75, 1.75, .02, mat(0x0b1a3a, .3, .2, { emissive: 0x1e3a8a, emissiveIntensity: .6 }), 0, 1, .06, lid);
      return (t, h) => lid.rotation.x = -.12 - Math.sin(t * .8) * .12 - h * .2;
    },
    desktop(g) {
      const parts = [box(2.2, 2.3, .1, M.ram, 0, 0, -.3), box(.8, .8, .22, M.metal, -.3, .45, -.1), box(.14, 1.5, .4, M.violet, .65, .35, -.05), box(1.7, .42, .42, M.body, -.05, -.65, 0)];
      const to = parts.map(p => p.position.clone()); parts.forEach(p => g.add(p));
      const f = cyl(.3, .08, M.cyan, -.3, .45, .06, g, 6); f.rotation.x = Math.PI / 2;
      return (t, h) => { const s = (1 - Math.cos(t * .7)) / 2 * (1 - h); parts.forEach((p, i) => { p.position.copy(to[i]); p.position.z += i * s * .35; }); f.position.z = .06 + s * .5; f.rotation.y = t * 3; };
    },
    data(g) {
      box(2.1, .35, 2.5, M.body, 0, -.3, 0, g);
      const disk = new T.Group(); disk.position.set(0, -.08, -.2); g.add(disk);
      cyl(.85, .05, M.metal, 0, 0, 0, disk, 48); cyl(.2, .12, M.slot, 0, .03, 0, disk); box(.5, .03, .08, M.cyan, .5, .04, 0, disk);
      const arm = box(.12, .06, 1.1, M.gold, .8, .05, .5, g);
      const bits = []; for (let i = 0; i < 26; i++) bits.push(box(.08, .08, .08, i % 3 ? M.cyan : M.violet, 0, 0, 0, g));
      return t => { disk.rotation.y = t * 2; arm.rotation.y = -.5 + Math.sin(t * 2) * .12;
        bits.forEach((b, i) => { const p = (t * .25 + i / 26) % 1, a = i * 2.4; b.position.set(Math.cos(a) * p * 1.7, p * 1.8, Math.sin(a) * p * 1.2); b.scale.setScalar(1 - p); }); };
    },
    upgrade(g) {
      box(3.2, .12, 2.2, M.slot, 0, -.8, 0, g); box(2.3, .1, .18, M.body, 0, -.7, -.5, g); box(1.5, .06, .3, M.body, -.3, -.72, .6, g);
      const ram = new T.Group(); box(2.2, .6, .08, M.ram, 0, 0, 0, ram); for (let i = 0; i < 5; i++) box(.3, .28, .05, M.chip, -.8 + i * .4, .04, .06, ram); box(2.1, .06, .1, M.gold, 0, -.29, 0, ram); g.add(ram);
      const ssd = new T.Group(); box(1.6, .08, .5, M.violet, 0, 0, 0, ssd); box(.45, .08, .38, M.chip, -.35, .08, 0, ssd); box(.45, .08, .38, M.chip, .3, .08, 0, ssd); g.add(ssd);
      return (t, h) => { const s = (1 + Math.cos(t * .9)) / 2 * (1 - h); ram.position.set(0, -.38 + s * 1.2, -.5); ssd.position.set(-.3, -.62 + s * .7, .6); };
    },
    printer(g) {
      box(2.9, 1.1, 1.8, M.body, 0, -.2, 0, g); box(2.4, .28, 1.5, M.chip, 0, .48, -.1, g); box(2, .05, .1, M.slot, 0, -.2, .93, g); box(.7, .22, .03, M.cyan, .8, .15, .92, g);
      const paper = box(1.7, .03, 1.2, mat(0xe8eefc, 0, .8), 0, -.24, 1, g), head = box(.35, .1, .25, M.violet, 0, .67, -.1, g);
      return t => { const p = (t * .35) % 1; paper.scale.z = .15 + p * .85; paper.position.z = .9 + paper.scale.z * .6; head.position.x = Math.sin(t * 2.2) * .9; };
    },
    cctv(g) {
      box(2.4, .4, 1.3, M.chip, 0, -.9, 0, g); for (let i = 0; i < 4; i++) box(.1, .08, .03, M.cyan, -.8 + i * .22, -.9, .67, g);
      cyl(.09, 1, M.metal, 0, -.2, 0, g);
      const head = new T.Group(); head.position.y = .45; g.add(head);
      box(.85, .7, 1.5, M.body, 0, 0, 0, head); box(1, .08, 1.7, M.metal, 0, .4, .1, head);
      cyl(.28, .25, M.slot, 0, 0, .85, head, 32).rotation.x = Math.PI / 2; cyl(.15, .06, M.blue, 0, 0, 1, head, 32).rotation.x = Math.PI / 2;
      const cone = new T.Mesh(new T.ConeGeometry(.7, 2, 32, 1, true), new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .09, side: T.DoubleSide, depthWrite: false }));
      cone.rotation.x = -Math.PI / 2; cone.position.z = 2; head.add(cone);
      return t => { head.rotation.y = Math.sin(t * .7) * .9; head.rotation.x = .16; };
    }
  };
  const hosts = [...document.querySelectorAll('[data-model]')];
  if (hosts.length) {
    let items, renderer, raf = 0; const seen = new Set();
    const boot = () => {
      renderer = makeRenderer(); const env = environment(renderer);
      items = hosts.map(host => {
        const scene = new T.Scene(), group = new T.Group(), camera = new T.PerspectiveCamera(32, 1.6, .1, 50);
        scene.environment = env; lights(scene); scene.add(group);
        const anim = MODELS[host.dataset.model](group);
        camera.position.set(0, 2.1, 7); camera.lookAt(0, 0, 0);
        const canvas = document.createElement('canvas'); host.append(canvas); canvas.setAttribute('aria-hidden', 'true');
        const it = { host, scene, group, camera, anim, canvas, h: 0, over: false };
        const card = host.closest('.service') || host;
        card.addEventListener('pointerenter', () => it.over = true); card.addEventListener('pointerleave', () => it.over = false);
        return it;
      });
    };
    const frame = ms => {
      raf = 0; const t = reduce ? 1 : ms / 1000;
      items.forEach((it, i) => {
        if (!seen.has(it.host)) return;
        const w = it.host.clientWidth, h = it.host.clientHeight; if (!w) return;
        renderer.setSize(w, h, false);
        if (it.canvas.width !== renderer.domElement.width || it.canvas.height !== renderer.domElement.height) { it.canvas.width = renderer.domElement.width; it.canvas.height = renderer.domElement.height; }
        it.camera.aspect = w / h; it.camera.updateProjectionMatrix();
        it.h += ((it.over ? 1 : 0) - it.h) * .08;
        it.group.rotation.y = -.35 + Math.sin(t * .4 + i) * .28; it.group.position.y = Math.sin(t * .9 + i) * .05; it.group.scale.setScalar(1 + it.h * .08);
        it.anim(t, it.h);
        renderer.render(it.scene, it.camera);
        const c = it.canvas.getContext('2d'); c.clearRect(0, 0, it.canvas.width, it.canvas.height); c.drawImage(renderer.domElement, 0, 0);
      });
      if (seen.size && !reduce && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      if (seen.size) { try { items || boot(); } catch (e) { console.error(e); return fail(); } raf = raf || requestAnimationFrame(frame); }
    });
    hosts.forEach(h => io.observe(h));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && items && !raf) raf = requestAnimationFrame(frame); });
  }
})();
