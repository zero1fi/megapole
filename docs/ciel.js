// Le fond du site : un ciel fixe qui passe du soir a la nuit puis a l'aube en descendant la page,
// des etoiles, deux projecteurs, et une ligne de tours dont les fenetres s'allument et s'eteignent.
// Optimise pour le scroll : les tours sont dessinees une fois dans des calques a part, et les variables
// de scroll sont posees sur le ciel et le haut de page seulement (pas sur toute la page).
(() => {
  const sky = document.querySelector(".ciel"), cv = sky && sky.querySelector("canvas");
  if (!cv) return;
  const hero = document.querySelector(".hero");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, p = 0, s = 0, stars = [], far = null, near = null, lastP = -1, lastS = -1;

  // Avancement dans la page (0 en haut, 1 en bas) et dans le premier ecran
  let maxScroll = 1;
  const measure = () => (maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight));
  const onScroll = () => {
    const y = scrollY;
    p = Math.min(1, Math.max(0, y / maxScroll));
    s = Math.min(1, y / innerHeight);
    if (Math.abs(p - lastP) > 0.0005) { sky.style.setProperty("--p", p.toFixed(4)); lastP = p; }
    if (hero && Math.abs(s - lastS) > 0.0005) { hero.style.setProperty("--s", s.toFixed(4)); lastS = s; }
  };
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } };

  // Une ligne de tours dessinee une fois dans son propre calque. Les fenetres changent ensuite une par une.
  const layer = (maxH, minW, maxW, lit, fill, alpha) => {
    const top0 = 30, h0 = Math.ceil(maxH + top0 + 60), c = document.createElement("canvas");
    c.width = Math.ceil(W * dpr); c.height = Math.ceil(h0 * dpr);
    const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = maxH + top0, towers = [];
    for (let x = -20; x < W + 20; ) {
      const w = minW + Math.random() * (maxW - minW), h = maxH * (0.35 + Math.random() * 0.65), win = [];
      for (let wy = 9; wy < h - 6; wy += 9) for (let wx = 5; wx < w - 5; wx += 7) win.push({ x: x + wx, y: base - h + wy, on: Math.random() < lit, warm: Math.random() < 0.82 });
      towers.push({ x, w, h, win, mast: h > maxH * 0.85 && Math.random() < 0.6 });
      x += w + 2 + Math.random() * 6;
    }
    g.fillStyle = fill;
    for (const b of towers) { g.fillRect(b.x, base - b.h, b.w, b.h + 60); if (b.mast) g.fillRect(b.x + b.w / 2 - 1, base - b.h - 18, 2, 18); }
    const paint = (w) => { g.fillStyle = !w.on ? fill : w.warm ? `rgba(255,180,94,${alpha})` : `rgba(170,205,255,${alpha * 0.8})`; g.fillRect(w.x, w.y, 3, 4); };
    for (const b of towers) for (const w of b.win) if (w.on) paint(w);
    return { c, towers, base, h0, flip() { const b = towers[(Math.random() * towers.length) | 0], w = b && b.win[(Math.random() * b.win.length) | 0]; if (w) { w.on = !w.on; paint(w); } } };
  };

  const build = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = cv.clientHeight || innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / 9000);
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.7, r: Math.random() * 1.2 + 0.3, t: Math.random() * 6.28, v: 0.6 + Math.random() * 1.6 }));
    const k = Math.min(1, W / 1400);
    far = layer(H * 0.2, 26 * k + 14, 60 * k + 20, 0.1, "#0b1430", 0.3);
    near = layer(H * 0.12, 34 * k + 18, 90 * k + 26, 0.18, "#04070f", 0.55);
    measure();
  };

  // Deux projecteurs : le degrade est cree une fois, on tourne le contexte pour les balayer
  let beam = null;
  const makeBeam = () => { beam = ctx.createLinearGradient(0, 0, 0, -H * 1.25); beam.addColorStop(0, "rgba(255,214,160,.16)"); beam.addColorStop(1, "rgba(255,214,160,0)"); };

  let last = 0;
  const frame = (t) => {
    requestAnimationFrame(frame);
    if (t - last < 33 || document.hidden) return;
    last = t;
    ctx.clearRect(0, 0, W, H);

    // Etoiles : elles s'effacent un peu vers l'aube
    const fade = 1 - Math.max(0, (p - 0.75) * 3.2);
    ctx.fillStyle = "#f3ead9";
    if (fade > 0) for (const st of stars) {
      ctx.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(st.t + t * 0.001 * st.v))) * fade * 0.85;
      const d = st.r * 1.8; ctx.fillRect(st.x - d / 2, st.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;

    // Projecteurs
    const lift = (1 - p) * 26, len = H * 1.25, half = 0.05;
    ctx.fillStyle = beam;
    for (const [fx, ph] of [[0.22, 0], [0.74, 2.1]]) {
      const a = Math.sin(t * 0.00025 + ph) * 0.42;
      ctx.save(); ctx.translate(W * fx, H + lift); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-Math.sin(half) * len, -Math.cos(half) * len); ctx.lineTo(Math.sin(half) * len, -Math.cos(half) * len); ctx.fill();
      ctx.restore();
    }

    // Les tours : au loin puis devant, qui montent un peu quand on descend
    const farBase = H + 8 - (1 - p) * 10, nearBase = H + 4 + lift * 0.4;
    ctx.drawImage(far.c, 0, farBase - far.base, W, far.h0);
    ctx.drawImage(near.c, 0, nearBase - near.base, W, near.h0);
    near.flip(); near.flip(); near.flip(); far.flip();

    // Feux rouges en haut des antennes
    ctx.fillStyle = `rgba(255,70,50,${0.4 + 0.6 * (Math.sin(t * 0.004) > 0)})`;
    ctx.beginPath();
    for (const b of near.towers) if (b.mast) { const x = b.x + b.w / 2, y = nearBase - b.h - 19; ctx.moveTo(x + 2.2, y); ctx.arc(x, y, 2.2, 0, 6.283); }
    ctx.fill();
  };

  build(); makeBeam(); onScroll();
  // Sur telephone la barre d'adresse change la hauteur : on ne redessine la ville que si la largeur change
  addEventListener("resize", () => { if (innerWidth !== W) { build(); makeBeam(); } measure(); ask(); });
  addEventListener("scroll", ask, { passive: true });
  new ResizeObserver(measure).observe(document.body);
  requestAnimationFrame(frame);
})();
