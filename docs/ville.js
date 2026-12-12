// Le premier ecran : une ville en calques, decoupes dans la vraie appli. Chaque appli de la barre des taches
// ouvre ou ferme sa tour. Tout est dessine dans un canvas 2D, sans moteur 3D, et s'arrete hors de l'ecran.
(() => {
  const D = {"W":3200,"H":1440,"eau":1191.8,"quai":[[521.9,1137.2],[3277.1,1137.2]],"pont":[[789.1,972.8,31.1],[750.6,964.7,29.7],[715.3,957.3,28.5],[682.7,950.5,27.3],[652.7,944.3,26.3],[624.9,938.5,25.4],[599.1,933.1,24.5],[575,928,23.6],[552.6,923.3,22.8],[531.6,919,22.1],[511.9,914.8,21.4],[493.4,911,20.8],[475.9,907.3,20.1],[459.5,903.9,19.6],[444,900.6,19],[429.3,897.6,18.5],[415.3,894.7,18.1],[402.1,891.9,17.6],[389.6,889.3,17.1],[377.6,886.8,16.7],[366.3,884.4,16.3]],"roue":{"c":[2479.4,915.7],"x":[204.69999999999982,3.099999999999909],"y":[1.900000000000091,188.39999999999986]},"L":{"s0":{"b":[23,386,3177,647]},"s1":{"b":[591,640,2609,412]},"s2":{"b":[652,743,2548,342]},"s3":{"b":[636,858,2564,247]},"s4":{"b":[478,956,2722,236]},"t-Navigateur":{"b":[1839,397,135,628],"b2":[1839,397,135,628],"row":4,"mem":2.6,"color":"#3d89fa","to":["US","DE","GB"],"fr":"Navigateur","en":"Browser","feu":[1926.6,395.7]},"t-Jeu":{"b":[1070,371,142,654],"b2":[1070,371,142,654],"row":4,"mem":3.4,"color":"#f75248","to":["NL"],"fr":"Jeu","en":"Game","feu":[1170.8,370]},"t-Musique":{"b":[1865,553,186,519],"b2":[1865,553,186,519],"row":2,"mem":0.4,"color":"#46f896","to":["SE"],"fr":"Musique","en":"Music","feu":[1986.5,551.3]},"t-Messages":{"b":[1235,484,145,562],"b2":[1235,484,145,562],"row":3,"mem":0.8,"color":"#8276ea","to":["US"],"fr":"Messages","en":"Chat","feu":[1337.9,482.8]},"t-Montage":{"b":[1461,427,123,598],"b2":[1461,427,123,598],"row":4,"mem":1.9,"color":"#fb9435","to":[],"fr":"Montage","en":"Video","feu":[1547.2,425.7]},"t-Photos":{"b":[1658,513,136,533],"b2":[1658,513,136,533],"row":3,"mem":0.6,"color":"#ef67aa","to":[],"fr":"Photos","en":"Photos","feu":[1747.3,511.9]},"t-Code":{"b":[2062,435,158,611],"b2":[2062,435,158,611],"row":3,"mem":1.3,"color":"#2fe4fc","to":["US"],"fr":"Code","en":"Code","feu":[2157.3,433.4]},"t-Notes":{"b":[1155,653,180,450],"b2":[1155,653,180,450],"row":1,"mem":0.14,"color":"#facb39","to":[],"fr":"Notes","en":"Notes","feu":[1281.1,650.7]},"t-Mails":{"b":[1433,560,151,512],"b2":[1433,560,151,512],"row":2,"mem":0.3,"color":"#64a8f0","to":["IE"],"fr":"Mails","en":"Mail","feu":[1537.5,558.4]},"t-Dessin":{"b":[965,553,174,519],"b2":[965,553,174,519],"row":2,"mem":0.5,"color":"#f56a52","to":[],"fr":"Dessin","en":"Draw","feu":[1087.5,551.3]},"t-Fichiers":{"b":[1664,653,173,450],"b2":[1664,653,174,450],"row":1,"mem":0.1,"color":"#f5bd54","to":["JP"],"fr":"Fichiers","en":"Files","feu":[1778.8,650.7]},"pieds":{"b":[2375,912,220,246]},"disque":{"b":[0,0,560,560]},"bateau0":{"b":[1052,1204,130,112]},"bateau2":{"b":[2423,1326,135,112]}}};
  const hero = document.querySelector("[data-ville]");
  if (!hero) return;
  const cv = hero.querySelector(".ville"), ctx = cv.getContext("2d"), back = document.createElement("canvas"), g = back.getContext("2d");
  const fond = hero.querySelector(".fond"), word = hero.querySelector(".marque"), etat = hero.querySelector(".etat"), bulle = hero.querySelector(".bulle"), bar = hero.querySelector(".applis");
  const small = innerWidth <= 700, set = small ? "p" : "g", EN = lang === "en";

  /* ---------- Images ---------- */
  const img = {}, load = (k, src) => { const i = (img[k] = new Image()); i.src = src; return i.decode().catch(() => {}); };
  const names = Object.keys(D.L), towers = names.filter((k) => k.startsWith("t-")).map((k) => ({ k, id: k.slice(2), ...D.L[k], h: 0, goal: 0, open: true }));
  if (EN) towers.forEach((t) => (t.b = t.b2));
  const ready = Promise.all(names.map((k) => load(k, `ville/${set}/${k.startsWith("t-") || k === "s4" ? lang + "/" : ""}${k}.webp`)));
  ["US", "DE", "GB", "NL", "SE", "IE", "JP"].forEach((c) => load("f-" + c, `ville/drapeaux/${c}.svg`));
  towers.forEach((t) => load("i-" + t.id, `ville/ic/${t.id}.webp`));
  const region = new Intl.DisplayNames([lang], { type: "region" });
  const go = (v) => (v < 1 ? `${Math.round(v * 1000)} ${EN ? "MB" : "Mo"}` : `${v.toLocaleString(lang, { maximumFractionDigits: 1 })} ${EN ? "GB" : "Go"}`);

  /* ---------- Cadrage : le quai reste a la meme hauteur, la ville remplit la largeur ---------- */
  let W, H, dpr, k, ox, oy;
  const place = () => {
    const r = hero.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
    const tall = W < H * 0.9;
    k = tall ? Math.max(W / 1400, H * 0.0003) : Math.max(W / D.W, H * 0.00058);
    const quai = H * (tall ? 0.645 : 0.735);
    ox = W / 2 - (tall ? 1592 : 1660) * k; oy = quai - D.eau * k;
    ox = Math.min(0, Math.max(W - D.W * k, ox));
    for (const c of [cv, back]) { c.width = W * dpr; c.height = H * dpr; }
    fond.style.cssText = `width:${D.W * k}px;height:${D.H * k}px;transform:translate(${ox}px,${oy}px)`;
    hero.style.setProperty("--quai", quai + "px"); hero.style.setProperty("--toit", oy + 371 * k + "px");
  };

  /* ---------- Camions, voitures, bateau ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  const onBridge = (t) => { const f = t * (D.pont.length - 1), i = Math.min(D.pont.length - 2, Math.floor(f)); return [0, 1, 2].map((n) => lerp(D.pont[i][n], D.pont[i + 1][n], f - i)); };
  const trucks = [0, 1, 2].map((i) => ({ t: i / 3 + 0.12, trip: null }));
  let turn = 0;
  const nextTrip = () => { const list = towers.filter((t) => t.open).flatMap((t) => t.to.map((c) => ({ id: t.id, c }))); return list.length ? list[turn++ % list.length] : null; };
  const cars = Array.from({ length: 15 }, (_, i) => ({ x: Math.random(), v: (0.012 + Math.random() * 0.012) * (i % 2 ? 1 : -1), c: ["#2a1f3c", "#3b2233", "#1e2547", "#4a3340"][i % 4] }));
  let spin = 0, speed = 0.1, bateau = 900, mx = 0, my = 0, tx = 0, ty = 0;

  const drawTruck = (c, o) => {
    if (!o.trip) return;
    const [x, y, s] = onBridge(o.t), w = s * 1.05, fade = Math.min(1, o.t * 12, (1 - o.t) * 8), f = img["f-" + o.trip.c];
    c.globalAlpha = fade;
    c.fillStyle = "#12101c"; c.fillRect(x - w / 2, y - s * 0.12, w, s * 0.14);
    if (f?.naturalWidth) c.drawImage(f, x - w / 2, y - s * 1.1, w, s);
    c.fillStyle = "#ff3a24"; c.fillRect(x - w * 0.42, y - s * 0.14, w * 0.16, s * 0.1); c.fillRect(x + w * 0.26, y - s * 0.14, w * 0.16, s * 0.1);
  };
  const drawLabel = (c, o) => {
    if (!o.trip) return;
    const [x, y, s] = onBridge(o.t), a = Math.min(1, o.t * 10, (0.62 - o.t) * 6); if (a <= 0) return;
    const z = Math.max(s * 0.72, 13 / k), name = region.of(o.trip.c);
    c.globalAlpha = a; c.font = `700 ${z}px Overpass, sans-serif`; c.textBaseline = "middle";
    const tw = c.measureText(name).width, w = tw + z * 5.6, h = z * 1.9, l = x - w / 2, t = y - s * 1.5 - h;
    c.fillStyle = "rgba(10,13,34,.9)"; c.beginPath(); c.roundRect(l, t, w, h, z * 0.35); c.fill();
    const ic = img["i-" + o.trip.id], f = img["f-" + o.trip.c], m = t + h / 2;
    if (ic?.naturalWidth) c.drawImage(ic, l + z * 0.45, m - z * 0.62, z * 1.24, z * 1.24);
    c.strokeStyle = c.fillStyle = "#fff3df"; c.lineWidth = z * 0.12; c.beginPath(); c.moveTo(l + z * 2, m); c.lineTo(l + z * 2.75, m); c.moveTo(l + z * 2.45, m - z * 0.3); c.lineTo(l + z * 2.75, m); c.lineTo(l + z * 2.45, m + z * 0.3); c.stroke();
    if (f?.naturalWidth) c.drawImage(f, l + z * 3.05, m - z * 0.5, z * 1.5, z);
    c.fillText(name, l + z * 4.95, m + z * 0.08);
  };

  /* ---------- Une image ---------- */
  const order = [...towers].sort((a, b) => b.row - a.row);
  const put = (key, dx = 0, dy = 0) => { const b = D.L[key].b; if (img[key].naturalWidth) g.drawImage(img[key], b[0] + dx, b[1] + dy, b[2], b[3]); };
  const draw = (time) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, back.width, back.height);
    g.setTransform(k * dpr, 0, 0, k * dpr, ox * dpr, oy * dpr);
    const par = (f) => -mx * 16 * f;
    for (const o of trucks) drawTruck(g, o);
    g.globalAlpha = 1;
    for (let r = 4; r >= 0; r--) {
      const f = 1 - r * 0.2; put("s" + (4 - r), par(f));
      for (const t of order) if (t.row === r && t.h > 0.004) {
        const [x, y, w, h] = t.b, i = img[t.k], n = i.naturalHeight; if (!n) continue;
        // La tour sort du sol : on ne dessine que ce qui depasse
        g.drawImage(i, 0, 0, i.naturalWidth, n * t.h, x + par(f), y + h * (1 - t.h), w, h * t.h);
        if (Math.sin(time * 2.2 + x) > 0.1 && t.h > 0.3) { g.fillStyle = "#ff4a32"; g.beginPath(); g.arc(t.feu[0] + par(f), t.feu[1] + h * (1 - t.h), 3.4, 0, 7); g.fill(); g.globalAlpha = 0.25; g.beginPath(); g.arc(t.feu[0] + par(f), t.feu[1] + h * (1 - t.h), 9, 0, 7); g.fill(); g.globalAlpha = 1; }
        if (t === hover) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.28; g.drawImage(i, 0, 0, i.naturalWidth, n * t.h, x + par(f), y + h * (1 - t.h), w, h * t.h); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
      }
    }
    const p = par(1), [q0, q1] = D.quai;
    for (const c of cars) {
      const x = q0[0] + 60 + c.x * (q1[0] - q0[0] - 60) + p, d = Math.sign(c.v), y = q0[1] + (d > 0 ? 9 : 0);
      g.fillStyle = c.c; g.beginPath(); g.roundRect(x - 20, y - 11, 40, 11, 4); g.roundRect(x - 12, y - 19, 23, 10, 4); g.fill();
      g.fillStyle = "#ffe2ad"; g.fillRect(x + d * 18 - 2, y - 8, 4, 4); g.globalAlpha = 0.22; g.beginPath(); g.arc(x + d * 22, y - 6, 11, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = "#ff3a24"; g.fillRect(x - d * 18 - 2, y - 8, 4, 4);
    }
    put("pieds", p);
    const R = D.roue; g.save(); g.transform(R.x[0], R.x[1], R.y[0], R.y[1], R.c[0] + p, R.c[1]); g.rotate(spin); if (img.disque.naturalWidth) g.drawImage(img.disque, -1, -1, 2, 2); g.restore();

    // A l'ecran : la ville, puis son reflet bande par bande
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(back, 0, 0);
    const y0 = Math.round((oy + D.eau * k) * dpr), st = Math.max(2, Math.round(2 * dpr)), deep = Math.min(cv.height - y0, 420 * k * dpr);
    for (let d = 0; d < deep; d += st) {
      const q = d / deep, wob = (Math.sin(d * 0.16 / dpr + time * 2.1) + Math.sin(d * 0.067 / dpr - time * 1.3)) * (1 + q * 5) * dpr * 0.8, sy = y0 - d * 1.7 - st - 4 + Math.sin(d * 0.3 / dpr + time * 3) * 2;
      if (sy < 0) break;
      ctx.globalAlpha = 0.62 * (1 - q) ** 1.2; ctx.drawImage(back, 0, sy, cv.width, st, wob, y0 + d, cv.width, st);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(k * dpr, 0, 0, k * dpr, ox * dpr, oy * dpr);
    const b = D.L.bateau0.b; if (img.bateau0.naturalWidth) ctx.drawImage(img.bateau0, bateau, b[1] + Math.sin(time * 0.9) * 2, b[2], b[3]);
    for (const o of trucks) drawLabel(ctx, o); ctx.globalAlpha = 1;
  };

  /* ---------- Boucle : 60 images/s quand une tour bouge, 30 sinon ---------- */
  let hover = null, seen = true, raf = 0, last = 0;
  const loop = (now) => {
    raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
    const moving = towers.some((t) => Math.abs(t.goal - t.h) > 0.002), dt = (now - last) / 1000;
    if (!moving && dt < 0.031) return;
    last = now; const s = Math.min(dt, 0.06);
    for (const t of towers) { const d = t.goal - t.h; t.h = Math.abs(d) < 0.002 ? t.goal : t.h + d * Math.min(1, s * 2.6) + Math.sign(d) * Math.min(Math.abs(d), s * 0.06); }
    const n = towers.filter((t) => t.open).length;
    speed += (0.05 + n * 0.028 - speed) * s; spin += speed * s;
    for (const o of trucks) { o.t += s * 0.035; if (o.t >= 1) { o.t = 0; o.trip = null; } if (!o.trip) { o.trip = nextTrip(); if (!o.trip) o.t = 0; } }
    for (const c of cars) c.x = (c.x + c.v * s * 2 + 1) % 1;
    bateau = bateau > D.W ? -160 : bateau + s * 9;
    mx += (tx - mx) * Math.min(1, s * 4); my += (ty - my) * Math.min(1, s * 4);
    word.style.setProperty("--mx", (-mx * 4).toFixed(2) + "px");
    draw(now / 1000);
  };
  const wake = () => { if (!raf && seen && !document.hidden) { last = performance.now() - 40; raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake);

  /* ---------- Barre des taches ---------- */
  let swap = 0;
  const say = (text) => { const s = etat.firstElementChild; s.classList.add("part"); clearTimeout(swap); swap = setTimeout(() => { s.textContent = text; s.classList.remove("part"); }, 170); };
  const toggle = (t) => {
    t.open = !t.open; t.goal = t.open ? 1 : 0;
    t.btn.setAttribute("aria-pressed", t.open);
    say(towers.every((x) => !x.open) ? TXT.empty : (t.open ? TXT.opened : TXT.closed).replace("%", t[lang]));
    wake();
  };
  for (const t of [...towers].sort((a, b) => a.b[0] - b.b[0])) {
    const b = (t.btn = document.createElement("button"));
    b.type = "button"; b.setAttribute("aria-pressed", "true"); b.setAttribute("aria-label", t[lang]);
    b.innerHTML = `<img src="ville/ic/${t.id}.webp" alt="" width="34" height="34"><span class="nom">${t[lang]}<small>${go(t.mem)}</small></span>`;
    b.onclick = () => toggle(t);
    b.onpointerenter = b.onfocus = () => (hover = t); b.onpointerleave = b.onblur = () => (hover = null);
    bar.append(b);
  }

  /* ---------- Souris sur la ville ---------- */
  const at = (e) => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left - ox) / k, y = (e.clientY - r.top - oy) / k; return [...order].reverse().find((t) => t.h > 0.2 && x > t.b[0] + 12 && x < t.b[0] + t.b[2] - 12 && y > t.b[1] + t.b[3] * (1 - t.h) && y < t.b[1] + t.b[3]); };
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5;
    if (e.target !== cv) { if (!bar.contains(e.target)) hover = null; bulle.hidden = true; return; }
    const t = at(e); hover = t || null; cv.style.cursor = t ? "pointer" : ""; bulle.hidden = !t;
    if (t) { bulle.textContent = `${t[lang]}, ${go(t.mem)}`; const r = hero.getBoundingClientRect(); bulle.style.transform = `translate(${Math.min(e.clientX + 16, W - bulle.offsetWidth - 12)}px, ${e.clientY - r.top - 44}px)`; }
  });
  hero.addEventListener("pointerleave", () => { tx = ty = 0; hover = null; bulle.hidden = true; });
  cv.addEventListener("click", (e) => { const t = at(e); if (t) { toggle(t); bulle.hidden = true; } });

  /* ---------- Depart : les tours sortent du sol devant le nom ---------- */
  place(); addEventListener("resize", () => { const w = innerWidth; if (w !== place.w || !small) { place.w = w; place(); draw(performance.now() / 1000); } });
  ready.then(() => {
    hero.classList.add("pret"); wake();
    [...order].reverse().forEach((t, i) => setTimeout(() => { if (t.open) t.goal = 1; }, 350 + i * 130));
  });
})();
