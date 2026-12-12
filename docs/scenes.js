// La page d'accueil sous le premier ecran : les plans filmes, les 24 heures, le jeu et les niveaux.
(() => {
  const q = (s) => document.querySelector(s);
  const pre = `ville/${lang}-`;

  /* ---------- Plans filmes : chaque scene monte du sol par-dessus la precedente ---------- */
  const plans = $$(".film .plan"), vids = $$("[data-film]"), steps = $$(".film .pas article");
  let on = -1, filmSeen = false;
  const play = () => vids.forEach((v, i) => { if (filmSeen && i === Math.max(0, on)) v.play().catch(() => {}); else if (!filmSeen || i !== on - 1) v.pause(); });
  const load = (i) => { const v = vids[i]; if (v && !v.src) { v.src = `${pre}${v.dataset.film}.mp4`; v.preload = "auto"; } };
  vids.forEach((v) => (v.poster = `${pre}${v.dataset.film}.webp`));
  const show = (i) => { if (i === on) return; on = i; load(i); load(i + 1); plans.forEach((p, j) => p.classList.toggle("on", j <= i)); play(); setTimeout(play, 1300); };
  new IntersectionObserver(([e]) => { filmSeen = e.isIntersecting; if (filmSeen) { load(0); if (on < 0) show(0); } play(); }, { rootMargin: "-2% 0px" }).observe(q(".film"));
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(steps.indexOf(e.target))), { rootMargin: "-55% 0px -44% 0px" });
  steps.forEach((s) => io.observe(s));
  // Le curseur du processeur : la roue filmee tourne plus ou moins vite
  const cpu = q("[data-cpu-in]"), cpuOut = q("[data-cpu]");
  const setCpu = () => { cpuOut.textContent = pct(+cpu.value); vids[2].playbackRate = vids[2].defaultPlaybackRate = Math.max(0.15, cpu.value / 40); cpu.style.setProperty("--v", (cpu.value - 5) / 95); };
  cpu.oninput = setCpu; setCpu();

  /* ---------- 24 heures : des rendus de la meme ville, fondus l'un dans l'autre ---------- */
  const KEYS = [6, 8.4, 10.5, 13.5, 16.5, 17.3, 18.2, 22.5], box = q("[data-journee]"), sun = q("[data-soleil]"), dial = q("[data-cadran]");
  const imgs = KEYS.map((h) => { const i = new Image(1600, 800); i.alt = ""; i.decoding = "async"; box.append(i); i.dataset.src = `${pre}h${h}.webp`; return i; });
  const setHour = (m) => {
    const h = m / 60; let i = KEYS.length - 1, f = 0;
    if (h >= KEYS[0] && h < KEYS.at(-1)) { i = KEYS.findIndex((k, j) => h >= k && h < KEYS[j + 1]); f = (h - KEYS[i]) / (KEYS[i + 1] - KEYS[i]); }
    f = f * f * (3 - 2 * f);
    imgs.forEach((e, j) => (e.style.opacity = j === i ? 1 : j === i + 1 ? f : 0));
    const t = new Date(2026, 11, 12, 0, m).toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" });
    dial.textContent = t; sun.setAttribute("aria-valuetext", t); sun.style.setProperty("--v", m / 1439);
  };
  setHour(360);
  const loadSky = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; loadSky.disconnect(); imgs.forEach((i) => (i.src = i.dataset.src)); }, { rootMargin: "80% 0px" });
  loadSky.observe(box);
  // En arrivant, la journee defile jusqu'a l'heure du visiteur, puis il prend la main
  let mine = false; sun.oninput = () => { mine = true; setHour(+sun.value); };
  const day = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; day.disconnect(); box.classList.add("vu");
    await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
    const d = new Date(), now = d.getHours() * 60 + d.getMinutes(), end = now < 400 ? now + 1440 : now, t0 = performance.now(), ms = 2600 + (end - 360) * 2.2;
    const step = (t) => { if (mine) return; const x = Math.min(1, Math.max(0, (t - t0) / ms)), z = x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2, m = Math.round(360 + (end - 360) * z) % 1440; sun.value = m; setHour(m); if (x < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, { threshold: 0.45 });
  day.observe(box);

  /* ---------- Le jeu et les niveaux ---------- */
  const MODES = [["eco", "q1", 1.8], ["normal", "q2", 8], ["high", "q3", 11.4], ["ultra", "q4", 42.7], ["jeu", "q0", 0]];
  const demo = q(".demo"), choix = q("[data-choix]"), gpu = q("[data-gpu]"), lv = q("[data-niveaux]");
  const shots = {}; for (const [m] of MODES.slice(0, 4)) { const i = (shots[m] = new Image(1600, 1000)); i.alt = TXT.altPause; i.loading = "lazy"; lv.append(i); i.src = `${pre}q-${m}.webp`; }
  let mode = null, val = 11.4;
  const btns = MODES.map(([m, t, v]) => {
    const b = document.createElement("button"); b.type = "button"; b.role = "radio"; b.className = m;
    b.innerHTML = `<b>${TXT[t]}</b><small>${TXT[t + "d"]}</small><em>${pct(v)}</em>`;
    b.onclick = () => { touched = true; pick(m); }; choix.append(b); return b;
  });
  let touched = false;
  const pick = (m, quiet) => {
    if (m === mode) return; mode = m; const i = MODES.findIndex((x) => x[0] === m), v = MODES[i][2];
    btns.forEach((b, j) => { b.setAttribute("aria-checked", i === j); b.tabIndex = i === j ? 0 : -1; });
    demo.classList.toggle("ouvert", m === "jeu");
    if (shots[m]) for (const k in shots) shots[k].classList.toggle("on", k === m);
    if (quiet) gpu.textContent = pct(v); else setTimeout(() => count(gpu, val, v, 700), m === "jeu" ? 450 : 0);
    const from = val; val = v; if (!quiet) gpu.textContent = pct(from);
  };
  choix.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); touched = true; const i = (MODES.findIndex((x) => x[0] === mode) + d + 5) % 5; pick(MODES[i][0]); btns[i].focus(); };
  pick("high", true);
  const seeGame = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seeGame.disconnect(); setTimeout(() => !touched && pick("jeu"), 1500); }, { threshold: 0.55 });
  seeGame.observe(demo);
})();
