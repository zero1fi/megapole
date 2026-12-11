// Tous les textes du site. Francais si le navigateur le parle, sinon anglais.
const T = {
  fr: {
    title: "Mégapole", guideTitle: "Mégapole, le guide",
    desc: "Le fond d'écran 3D où chaque appli ouverte est une tour. Gratuit, pour Windows et Linux.",
    skip: "Aller au contenu", navGuide: "Le guide", navGet: "Télécharger", home: "Accueil",
    fTag: "Une ville pour ton bureau, construite par zero.", fVer: "Versions", fLic: "Licence", fCred: "Crédits", fLegal: "Mentions légales", fPriv: "Confidentialité", fTerms: "Conditions d'utilisation", fNav: "Pied de page",
    signH: "Fond d'écran 3D pour ton PC", signL: "Ce que montre la ville",
    s1: "Chaque appli ouverte", s1b: "une tour", s2: "Chaque serveur à l'étranger", s2b: "un camion",
    s3: "Ton processeur", s3b: "la grande roue", s4: "Tu lances un jeu", s4b: "la ville s'arrête",
    getWin: "Télécharger pour Windows", winMeta: "Gratuit, 4,5 Mo, Windows 10 et 11", getLin: "Tu es sur Linux ? Il y a une version bêta",
    getLin2: "Version Linux", linMeta: "AppImage et .deb, en bêta",
    share: "Envoyer le lien à mon PC", mobileP: "Mégapole s'installe sur un ordinateur", copied: "Lien copié",
    towersH: "Une appli, une tour", towersP: "Plus une appli prend de mémoire, plus sa tour monte. Son logo s'allume au dernier étage. Tu fermes l'appli, la tour s'enfonce dans le sol.",
    roadH: "Les camions partent à l'étranger", roadP: "Quand une appli parle à un serveur américain, un camion américain traverse le pont. Le panneau au bord de l'eau liste les pays. Le pays est trouvé sur ton PC, rien n'est demandé à internet.",
    wheelH: "La grande roue, c'est ton processeur", wheelP: "Plus il travaille, plus elle tourne vite. Lance une grosse compilation ou un export vidéo, tu la verras s'emballer.",
    pauseH: "Tu joues, la ville s'arrête", pauseP: "Dès qu'une fenêtre passe devant le bureau, Mégapole ne dessine plus rien. Sur le PC de test, la carte graphique tombe à 0 %.",
    game: "Un jeu au hasard", gpuL: "de carte graphique pour Mégapole", pauseOn: "Ouvrir une fenêtre", pauseOff: "Revenir au bureau",
    qualH: "Petit portable ou gros PC", qualP: "Au premier lancement, Mégapole teste ta carte graphique et choisit le niveau. Tu peux le changer depuis l'icône près de l'horloge.",
    qualN: "Part de carte graphique mesurée en 1080p sur une GTX 1650, bureau affiché.", qualT: "Part de carte graphique selon le niveau de qualité",
    q1: "Économe", q1d: "15 images/s, sur batterie", q2: "Équilibré", q2d: "24 images/s", q3: "Beau", q3d: "30 images/s, reflets nets", q4: "Ultra", q4d: "60 images/s, plus de voitures", q0: "En pause", q0d: "une fenêtre devant",
    getH: "Pose ta ville sur ton bureau",
    private: "Pas de compte, pas de pub. L'appli n'envoie rien sur internet : ce qu'elle lit sur ton PC y reste.",
    winP: "Windows peut afficher « Windows a protégé votre ordinateur » parce que l'appli n'est pas signée. Clique sur « Informations complémentaires », puis « Exécuter quand même ».",
    linP: "Linux : testé sur un bureau virtuel seulement. La pause automatique demande une session X11.",
    guideLink: "Installer, régler, désinstaller : tout est dans le guide",
    credits: 'Pays : <a href="https://db-ip.com">IP Geolocation by DB-IP</a>. 3D : <a href="https://threejs.org">three.js</a>. Drapeaux : <a href="https://gitlab.com/catamphetamine/country-flag-icons">country-flag-icons</a>.',
    altTours: "Les tours des applis au coucher du soleil, chaque logo allumé au dernier étage", altRoad: "Le pont rouge au-dessus de l'eau, un panneau indique les États-Unis", altWheel: "La grande roue illuminée la nuit, à côté des tours", altPause: "La ville de nuit vue de loin, projecteurs allumés",
    gWin: "Installer sur Windows", gWinL: ["Télécharge <a href='https://github.com/zero1fi/megapole/releases/latest/download/Megapole-windows.exe'>Megapole-windows.exe</a> et ouvre-le.", "Si un écran bleu « Windows a protégé votre ordinateur » apparaît, clique sur « Informations complémentaires », puis « Exécuter quand même ». Il apparaît parce que signer une appli coûte cher.", "Lance Mégapole depuis le menu Démarrer. La ville se place derrière tes icônes.", "Pour l'avoir à chaque démarrage : clic droit sur l'icône du pont près de l'horloge, « Lancer avec Windows »."],
    gLin: "Installer sur Linux", gLinL: ["<b>AppImage</b> : <code>chmod +x Megapole-linux.AppImage</code> puis <code>./Megapole-linux.AppImage</code>", "<b>Ubuntu, Debian</b> : <code>sudo apt install ./Megapole-linux.deb</code>", "La version Linux est en bêta. Avec Wayland, clique sur la ville pour la réveiller : elle se met en pause dès que tu utilises autre chose.", "Un clic droit sur la ville ouvre le menu, pour régler la qualité ou quitter."],
    gUse: "S'en servir", gUseL: ["Passe la souris sur une tour pour voir son nom.", "Clique dessus pour voir sa mémoire, son processeur et les pays contactés. Tu peux fermer l'appli de là.", "Passe la souris sur un camion pour savoir d'où il vient et où il va.", "Une tour signalée comme à vérifier tourne depuis un dossier temporaire ou Téléchargements. Ce n'est pas forcément grave.", "Clic droit sur l'icône du pont près de l'horloge : qualité, pause, quitter."],
    gFaq: "Questions", gFaqL: [["Est-ce que mes jeux vont ralentir ?", "Non. Dès que le bureau n'est plus au premier plan, la ville arrête de dessiner. Mesuré : 0 % de carte graphique, 0 % de processeur."], ["Combien de mémoire ça prend ?", "Environ 500 Mo quand on la regarde, 340 Mo en pause."], ["Et avec deux écrans ?", "La ville s'affiche sur l'écran principal. L'autre garde ton fond d'écran."], ["Est-ce que l'appli envoie des données ?", "Non, elle ne se connecte à rien. Le pays des serveurs vient d'une base rangée dans l'appli. Le code est <a href='https://github.com/zero1fi/megapole'>sur GitHub</a>."], ["Comment l'enlever ?", "Windows : Paramètres, Applications, Megapole, Désinstaller. Linux : <code>sudo apt remove megapole</code>, ou supprime l'AppImage. Ton ancien fond d'écran revient."]],
  },
  en: {
    title: "Mégapole", guideTitle: "Mégapole, the guide",
    desc: "The 3D wallpaper where every open app is a tower. Free, for Windows and Linux.",
    skip: "Skip to content", navGuide: "Guide", navGet: "Download", home: "Home",
    fTag: "A city for your desktop, built by zero.", fVer: "Releases", fLic: "License", fCred: "Credits", fLegal: "Legal notice", fPriv: "Privacy", fTerms: "Terms of use", fNav: "Footer",
    signH: "A 3D wallpaper for your PC", signL: "What the city shows",
    s1: "Every open app", s1b: "a tower", s2: "Every server abroad", s2b: "a truck",
    s3: "Your CPU", s3b: "the big wheel", s4: "You start a game", s4b: "the city stops",
    getWin: "Download for Windows", winMeta: "Free, 4.5 MB, Windows 10 and 11", getLin: "On Linux? There's a beta",
    getLin2: "Linux version", linMeta: "AppImage and .deb, in beta",
    share: "Send the link to my PC", mobileP: "Mégapole installs on a computer", copied: "Link copied",
    towersH: "One app, one tower", towersP: "The more memory an app uses, the taller its tower. Its logo lights up on the top floor. Close the app and the tower sinks into the ground.",
    roadH: "Trucks head abroad", roadP: "When an app talks to a server in the US, an American truck crosses the bridge. The sign by the water lists the countries. The lookup happens on your PC, nothing is asked online.",
    wheelH: "The big wheel is your CPU", wheelP: "The harder it works, the faster it spins. Start a big build or a video export and watch it go.",
    pauseH: "Start a game, the city stops", pauseP: "As soon as a window covers the desktop, Mégapole stops drawing. On the test PC, GPU use drops to 0%.",
    game: "Some game", gpuL: "of your GPU used by Mégapole", pauseOn: "Open a window", pauseOff: "Back to the desktop",
    qualH: "Small laptop or big rig", qualP: "On first launch, Mégapole tests your graphics card and picks a level. You can change it from the icon near the clock.",
    qualN: "GPU use measured at 1080p on a GTX 1650, desktop showing.", qualT: "GPU use by quality level",
    q1: "Saver", q1d: "15 fps, on battery", q2: "Balanced", q2d: "24 fps", q3: "Pretty", q3d: "30 fps, sharp reflections", q4: "Ultra", q4d: "60 fps, more cars", q0: "Paused", q0d: "a window in front",
    getH: "Put the city on your desktop",
    private: "No account, no ads. The app sends nothing over the internet: what it reads on your PC stays there.",
    winP: "Windows may say “Windows protected your PC” because the app isn't signed. Click “More info”, then “Run anyway”.",
    linP: "Linux: only tested on a virtual desktop so far. Auto pause needs an X11 session.",
    guideLink: "Install, tweak, uninstall: it's all in the guide",
    credits: 'Countries: <a href="https://db-ip.com">IP Geolocation by DB-IP</a>. 3D: <a href="https://threejs.org">three.js</a>. Flags: <a href="https://gitlab.com/catamphetamine/country-flag-icons">country-flag-icons</a>.',
    altTours: "The app towers at sunset, each logo lit on the top floor", altRoad: "The red bridge over the water, a sign pointing to the United States", altWheel: "The big wheel lit up at night next to the towers", altPause: "The city at night from afar, searchlights on",
    gWin: "Install on Windows", gWinL: ["Download <a href='https://github.com/zero1fi/megapole/releases/latest/download/Megapole-windows.exe'>Megapole-windows.exe</a> and open it.", "If you see “Windows protected your PC”, click “More info”, then “Run anyway”. It shows up because signing an app is expensive.", "Start Mégapole from the Start menu. The city slides in behind your icons.", "To get it every time you log in: right-click the bridge icon near the clock, “Start with Windows”."],
    gLin: "Install on Linux", gLinL: ["<b>AppImage</b>: <code>chmod +x Megapole-linux.AppImage</code> then <code>./Megapole-linux.AppImage</code>", "<b>Ubuntu, Debian</b>: <code>sudo apt install ./Megapole-linux.deb</code>", "The Linux version is in beta. On Wayland, click the city to wake it up: it pauses as soon as you use something else.", "Right-click the city for the menu, to set quality or quit."],
    gUse: "Using it", gUseL: ["Hover a tower to see its name.", "Click it for memory, CPU and the countries it talks to. You can close the app from there.", "Hover a truck to see where it comes from and where it's going.", "A tower marked as worth a look runs from a temp or Downloads folder. That's not always a problem.", "Right-click the bridge icon near the clock: quality, pause, quit."],
    gFaq: "Questions", gFaqL: [["Will it slow down my games?", "No. Once the desktop is no longer in front, the city stops drawing. Measured: 0% GPU, 0% CPU."], ["How much memory does it use?", "About 500 MB while you're looking at it, 340 MB paused."], ["What about two screens?", "The city shows on your main screen. The other one keeps its wallpaper."], ["Does it send any data?", "No, it doesn't connect to anything. Server countries come from a database inside the app. The code is <a href='https://github.com/zero1fi/megapole'>on GitHub</a>."], ["How do I remove it?", "Windows: Settings, Apps, Megapole, Uninstall. Linux: <code>sudo apt remove megapole</code>, or delete the AppImage. Your old wallpaper comes back."]],
  },
};
const lang = navigator.languages.some((l) => l.toLowerCase().startsWith("fr")) ? "fr" : "en", TXT = (window.TXT = T[lang]);
const $$ = (s) => [...document.querySelectorAll(s)];
const pct = (v) => v.toLocaleString(lang, { maximumFractionDigits: 1 }) + (lang === "fr" ? " %" : "%");
document.documentElement.lang = lang;
document.documentElement.classList.add("js");

// Le pied de page, le meme sur toutes les pages
const foot = document.querySelector("[data-pied]");
if (foot) foot.innerHTML = `<div class="cadre pied">
  <div class="pied-moi"><a class="logo" href="./"><img src="favicon.svg?v=2" alt="" width="34" height="34"><span>Mégapole</span></a><p>${T[lang].fTag}</p></div>
  <nav class="pied-liens" aria-label="${T[lang].fNav}">
    <div><a href="https://github.com/zero1fi/megapole">GitHub</a><a href="./#telecharger">${T[lang].navGet}</a><a href="https://github.com/zero1fi/megapole/releases">${T[lang].fVer}</a><a href="licence.html">${T[lang].fLic}</a><a href="credits.html">${T[lang].fCred}</a></div>
    <div class="legal"><a href="mentions.html">${T[lang].fLegal}</a><a href="confidentialite.html">${T[lang].fPriv}</a><a href="conditions.html">${T[lang].fTerms}</a></div>
  </nav>
</div>
<p class="geant" aria-hidden="true" data-geant>${[..."Mégapole"].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</p>`;

// L'heure du visiteur dans la barre du haut, comme l'horloge de la barre des taches
const clock = document.querySelector("[data-heure]");
const tick = () => clock && (clock.textContent = new Date().toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }));
tick(); setInterval(tick, 10000);
document.title = window.PAGE_TITLE || (document.body.dataset.page === "guide" ? TXT.guideTitle : TXT.title);
document.querySelector("meta[name=description]").content = TXT.desc;
$$("[data-t]").forEach((e) => (e.textContent = TXT[e.dataset.t]));
$$("[data-h]").forEach((e) => (e.innerHTML = TXT[e.dataset.h]));
$$("[data-l]").forEach((e) => (e.innerHTML = TXT[e.dataset.l].map((x) => `<li>${x}</li>`).join("")));
$$("[data-d]").forEach((e) => (e.innerHTML = TXT[e.dataset.d].map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join("")));
$$("[data-a]").forEach((e) => e.setAttribute(e.tagName === "IMG" ? "alt" : "aria-label", TXT[e.dataset.a]));
$$("[data-n]").forEach((e) => (e.textContent = pct(+e.dataset.n)));

// Titres decoupes mot par mot : chaque mot monte a son tour
$$("[data-split]").forEach((e) => { let i = 0; e.innerHTML = e.textContent.split(" ").map((w) => `<span class="m"><span style="--i:${i++}">${w}</span></span>`).join(" "); });

// Le nom s'allume lettre par lettre, comme des fenetres le soir, dans le desordre
$$("[data-lettres]").forEach((e) => (e.innerHTML = [...e.textContent].map((c) => `<span style="--d:${(0.25 + Math.random() * 1.1).toFixed(2)}s">${c}</span>`).join("")));

// Les paragraphes arrivent mot par mot, flous puis nets
$$("[data-mots]").forEach((e) => { let i = 0; e.innerHTML = e.textContent.split(" ").map((w) => `<span class="w" style="--i:${i++}">${w}</span>`).join(" "); });

// Un nombre qui defile jusqu'a sa valeur
const count = (el, from, to, ms) => {
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 4); el.textContent = pct(Math.round((from + (to - from) * e) * 10) / 10); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};

// Apparitions au defilement, une seule fois. Les animations jouent toujours, meme si le systeme demande de les reduire.
const seen = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("vu"); seen.unobserve(e.target);
  if (e.target.classList.contains("borne")) e.target.querySelectorAll("em").forEach((n, i) => setTimeout(() => count(n, 0, +n.dataset.n, 1100), 250 + i * 120));
  if (e.target.classList.contains("demo")) setTimeout(() => pause(true), 500);
}), { rootMargin: "0px 0px -15% 0px" });
// Le nom geant tout en bas : il est colle au bord de l'ecran, il lui faut son propre seuil
const geant = document.querySelector("[data-geant]");
if (geant) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { geant.classList.add("vu"); io.disconnect(); } }, { threshold: 0.3 }); io.observe(geant); }
$$("[data-r], [data-split], [data-mots]").forEach((e) => seen.observe(e));
document.querySelector(".hero h1, .guide-haut h1")?.classList.add("vu");

// La demo de la pause : une fenetre passe devant, la ville s'eteint, le compteur tombe a 0
const demo = document.querySelector(".demo"), btn = document.querySelector(".bascule");
let paused = false;
function pause(on) {
  if (!demo || on === paused) return;
  paused = on; demo.classList.toggle("ouvert", on);
  btn.setAttribute("aria-pressed", on); btn.firstElementChild.textContent = on ? TXT.pauseOff : TXT.pauseOn;
  const n = demo.querySelector("[data-gpu]");
  setTimeout(() => count(n, on ? 11.4 : 0, on ? 0 : 11.4, 900), on ? 650 : 200);
}
if (btn) { btn.firstElementChild.textContent = TXT.pauseOn; btn.setAttribute("aria-pressed", "false"); demo.querySelector("[data-gpu]").textContent = pct(11.4); btn.onclick = () => pause(!paused); }

// Les images suivent la souris : elles penchent un peu et une lumiere glisse dessus
if (matchMedia("(hover: hover)").matches) $$(".fig:not(.plein), .demo").forEach((f) => {
  f.addEventListener("pointermove", (e) => {
    const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    f.style.cssText = `--x:${(x * 100).toFixed(1)}%;--y:${(y * 100).toFixed(1)}%;--rx:${((x - 0.5) * 5).toFixed(2)}deg;--ry:${((0.5 - y) * 4).toFixed(2)}deg`;
  });
  f.addEventListener("pointerleave", () => (f.style.cssText = ""));
});

// La barre du haut : un fond des qu'on descend, se cache en descendant, revient en remontant
const bar = document.querySelector("header");
let lastY = 0;
const onScroll = () => { const y = scrollY; bar.classList.toggle("bas", y > 40); bar.classList.toggle("cache", y > 600 && y > lastY && !bar.contains(document.activeElement)); lastY = y; };
addEventListener("scroll", onScroll, { passive: true }); onScroll();

// Sur telephone on ne peut pas installer : on propose d'envoyer le lien a son PC
const phone = matchMedia("(pointer: coarse)").matches && innerWidth < 820;
if (phone) {
  $$(".pc").forEach((e) => e.remove());
  const url = "https://zero1fi.github.io/megapole/";
  $$(".partage").forEach((b) => { b.hidden = false; b.onclick = () => (navigator.share ? navigator.share({ title: "Mégapole", url }).catch(() => {}) : navigator.clipboard.writeText(url).then(() => (b.querySelector("b").textContent = TXT.copied))); });
} else if (/Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent)) {
  // Sur Linux, le panneau Linux passe en premier
  const fin = document.querySelector(".fin .actions");
  if (fin) { const l = fin.querySelector("[data-os=lin]"), w = fin.querySelector("[data-os=win]"); l.classList.remove("second"); w.classList.add("second"); fin.prepend(l); }
}
