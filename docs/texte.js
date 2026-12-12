// Tous les textes du site. Francais si le navigateur le parle, sinon anglais.
const T = {
  fr: {
    title: "Mégapole", guideTitle: "Mégapole, le guide",
    desc: "Le fond d'écran 3D où chaque appli ouverte est une tour. Gratuit, pour Windows et Linux.",
    skip: "Aller au contenu", navGuide: "Le guide", navGet: "Télécharger", home: "Accueil",
    fTag: "Une ville pour ton bureau, construite par zero.", fVer: "Versions", fLic: "Licence", fCred: "Crédits", fLegal: "Mentions légales", fPriv: "Confidentialité", fTerms: "Conditions d'utilisation", fNav: "Pied de page",
    dit: "Un fond d'écran 3D pour ton PC. Chaque appli ouverte y devient une tour.", hint: "Clique sur une appli pour la fermer", closed: "% : fermé, la tour redescend", opened: "% : ouvert, la tour remonte", empty: "Tout est fermé, il ne reste que la ville", apps: "Applis ouvertes, en exemple", altVille: "La ville au crépuscule, une tour par appli ouverte, son logo au dernier étage",
    getWin: "Télécharger pour Windows", winMeta: "Gratuit, 4,5 Mo, Windows 10 et 11",
    getLin: "Télécharger pour Linux", linMeta: "AppImage et .deb, en bêta",
    share: "Envoyer le lien à mon PC", mobileP: "Mégapole s'installe sur un ordinateur", copied: "Lien copié",
    towersH: "Plus une appli prend de mémoire, plus sa tour monte", towersP: "Son logo s'allume au dernier étage. Quand tu fermes l'appli, la tour s'enfonce dans le sol.",
    roadH: "Les camions partent vers les pays que tes applis contactent", roadP: "Une appli parle à un serveur suédois : un camion suédois traverse le pont. Le pays est trouvé sur ton PC, rien n'est demandé à internet.",
    wheelH: "La grande roue tourne avec ton processeur", wheelP: "Un export vidéo ou une grosse compilation, et elle s'emballe.", cpu: "Processeur",
    skyH: "Le ciel suit l'heure de ton PC", skyP: "Le soleil se couche, les fenêtres s'allument, puis il n'y a plus que la lune. Ici, une journée de décembre.", skyL: "Heure de la journée", altSky: "La même ville à différentes heures, de la nuit à l'aube, en plein jour et au coucher du soleil",
    pauseH: "Tu lances un jeu, la ville s'arrête", pauseP: "Dès qu'une fenêtre couvre le bureau, Mégapole ne dessine plus rien. Le reste du temps, l'appli choisit le niveau qui va à ta carte graphique. Tu peux le changer près de l'horloge.",
    game: "Un jeu au hasard", gpuL: "de carte graphique pour Mégapole",
    qualN: "Part de carte graphique mesurée en 1080p sur une GTX 1650, bureau affiché.", qualT: "Part de carte graphique selon le niveau de qualité",
    q1: "Économe", q1d: "15 images/s, sur batterie", q2: "Équilibré", q2d: "24 images/s", q3: "Beau", q3d: "30 images/s, reflets nets", q4: "Ultra", q4d: "60 images/s, plus de voitures", q0: "Un jeu devant", q0d: "la ville est en pause",
    getH: "Pose la ville sur ton bureau",
    private: "Pas de compte, pas de pub. L'appli n'envoie rien sur internet : ce qu'elle lit sur ton PC y reste.",
    winP: "Windows peut afficher « Windows a protégé votre ordinateur » parce que l'appli n'est pas signée. Clique sur « Informations complémentaires », puis « Exécuter quand même ».",
    linP: "Linux : testé sur un bureau virtuel seulement. La pause automatique demande une session X11.",
    guideLink: "Installer, régler, désinstaller : tout est dans le guide",
    credits: 'Pays : <a href="https://db-ip.com">IP Geolocation by DB-IP</a>. 3D : <a href="https://threejs.org">three.js</a>. Drapeaux : <a href="https://gitlab.com/catamphetamine/country-flag-icons">country-flag-icons</a>.',
    altTours: "Les tours des applis au crépuscule, certaines montent et descendent", altRoad: "Un camion traverse le pont rouge, une étiquette indique son pays", altWheel: "La grande roue illuminée la nuit, à côté des tours", altPause: "La ville de nuit vue de loin, projecteurs allumés",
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
    dit: "A 3D wallpaper for your PC. Every app you open becomes a tower.", hint: "Click an app to close it", closed: "% closed, its tower sinks", opened: "% open, its tower is back up", empty: "Everything is closed, only the city is left", apps: "Open apps, as an example", altVille: "The city at dusk, one tower per open app with its logo on the top floor",
    getWin: "Download for Windows", winMeta: "Free, 4.5 MB, Windows 10 and 11",
    getLin: "Download for Linux", linMeta: "AppImage and .deb, in beta",
    share: "Send the link to my PC", mobileP: "Mégapole installs on a computer", copied: "Link copied",
    towersH: "The more memory an app uses, the taller its tower", towersP: "Its logo lights up on the top floor. Close the app and the tower sinks into the ground.",
    roadH: "Trucks head for the countries your apps talk to", roadP: "An app talks to a server in Sweden, a Swedish truck crosses the bridge. The lookup happens on your PC, nothing is asked online.",
    wheelH: "The big wheel runs on your CPU", wheelP: "Start a video export or a big build and watch it go.", cpu: "CPU",
    skyH: "The sky follows your PC's clock", skyP: "The sun goes down, the windows light up, then only the moon is left. This is a day in December.", skyL: "Time of day", altSky: "The same city at different hours: night, dawn, midday and sunset",
    pauseH: "Start a game and the city stops", pauseP: "As soon as a window covers the desktop, Mégapole stops drawing. The rest of the time it picks the level that suits your graphics card. You can change it near the clock.",
    game: "Some game", gpuL: "of your GPU used by Mégapole",
    qualN: "GPU use measured at 1080p on a GTX 1650, desktop showing.", qualT: "GPU use by quality level",
    q1: "Saver", q1d: "15 fps, on battery", q2: "Balanced", q2d: "24 fps", q3: "Pretty", q3d: "30 fps, sharp reflections", q4: "Ultra", q4d: "60 fps, more cars", q0: "A game in front", q0d: "the city is paused",
    getH: "Put the city on your desktop",
    private: "No account, no ads. The app sends nothing over the internet: what it reads on your PC stays there.",
    winP: "Windows may say “Windows protected your PC” because the app isn't signed. Click “More info”, then “Run anyway”.",
    linP: "Linux: only tested on a virtual desktop so far. Auto pause needs an X11 session.",
    guideLink: "Install, tweak, uninstall: it's all in the guide",
    credits: 'Countries: <a href="https://db-ip.com">IP Geolocation by DB-IP</a>. 3D: <a href="https://threejs.org">three.js</a>. Flags: <a href="https://gitlab.com/catamphetamine/country-flag-icons">country-flag-icons</a>.',
    altTours: "App towers at dusk, some rising and sinking", altRoad: "A truck crossing the red bridge, a tag shows its country", altWheel: "The big wheel lit up at night next to the towers", altPause: "The city at night from afar, searchlights on",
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

// L'heure et la date du visiteur, comme dans la barre des taches
const tick = () => { const d = new Date(); $$("[data-heure]").forEach((e) => (e.textContent = d.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }))); $$("[data-date]").forEach((e) => (e.textContent = d.toLocaleDateString(lang, { day: "2-digit", month: "2-digit", year: "numeric" }))); };
tick(); setInterval(tick, 10000);
document.title = window.PAGE_TITLE || (document.body.dataset.page === "guide" ? TXT.guideTitle : TXT.title);
document.querySelector("meta[name=description]").content = TXT.desc;
$$("[data-t]").forEach((e) => (e.textContent = TXT[e.dataset.t]));
$$("[data-h]").forEach((e) => (e.innerHTML = TXT[e.dataset.h]));
$$("[data-l]").forEach((e) => (e.innerHTML = TXT[e.dataset.l].map((x) => `<li>${x}</li>`).join("")));
$$("[data-d]").forEach((e) => (e.innerHTML = TXT[e.dataset.d].map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join("")));
$$("[data-a]").forEach((e) => e.setAttribute(e.tagName === "IMG" ? "alt" : "aria-label", TXT[e.dataset.a]));

// Titres decoupes mot par mot : chaque mot monte a son tour
$$("[data-split]").forEach((e) => { let i = 0; e.innerHTML = e.textContent.split(" ").map((w) => `<span class="m"><span style="--i:${i++}">${w}</span></span>`).join(" "); });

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
}), { rootMargin: "0px 0px -15% 0px" });
// Le nom geant tout en bas : il est colle au bord de l'ecran, il lui faut son propre seuil
const geant = document.querySelector("[data-geant]");
if (geant) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { geant.classList.add("vu"); io.disconnect(); } }, { threshold: 0.3 }); io.observe(geant); }
$$("[data-r], [data-split], [data-mots]").forEach((e) => seen.observe(e));
document.querySelector(".guide-haut h1")?.classList.add("vu");

// La barre du haut : un fond des qu'on descend, et sa guirlande s'allume a mesure qu'on avance dans la page
const bar = document.querySelector("header"), wire = document.createElement("i");
wire.className = "guirlande"; wire.setAttribute("aria-hidden", "true"); bar.append(wire);
let ask = false;
const onScroll = () => { ask = false; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight; bar.classList.toggle("bas", y > 40); wire.style.setProperty("--lu", (Math.min(1, y / Math.max(1, max)) * 100).toFixed(2) + "%"); };
addEventListener("scroll", () => { if (!ask) { ask = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

// Sur telephone on ne peut pas installer : on propose d'envoyer le lien a son PC
const phone = matchMedia("(pointer: coarse)").matches && innerWidth < 820;
if (phone) {
  $$(".pc").forEach((e) => e.remove());
  const url = "https://zero1fi.github.io/megapole/";
  $$(".partage").forEach((b) => { b.hidden = false; b.onclick = () => (navigator.share ? navigator.share({ title: "Mégapole", url }).catch(() => {}) : navigator.clipboard.writeText(url).then(() => (b.querySelector("b").textContent = TXT.copied))); });
} else if (/Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent)) {
  // Sur Linux, c'est la version Linux qui passe en premier
  $$(".hero [data-os]").forEach((e) => (e.hidden = e.dataset.os !== "lin"));
  const ways = document.querySelector(".voies"), l = ways && ways.querySelector("[data-os=lin]");
  if (l) { ways.prepend(l); l.querySelector(".bouton").classList.remove("second"); ways.querySelector("[data-os=win] .bouton").classList.add("second"); }
}
