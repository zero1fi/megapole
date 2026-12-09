// Tous les textes du site. Francais si le navigateur le parle, sinon anglais.
const T = {
  fr: {
    title: "Mégapole, le fond d'écran qui vit avec ton PC", guideTitle: "Le guide de Mégapole",
    desc: "Le fond d'écran 3D où chaque appli ouverte est une tour. Gratuit, pour Windows et Linux.",
    navGuide: "Le guide", navGet: "Télécharger", home: "Accueil",
    h1: "Ton PC est une ville", intro: "Mégapole est un fond d'écran 3D. Chaque appli ouverte devient une tour, et le ciel suit l'heure qu'il est chez toi.",
    getWin: "Télécharger pour Windows", getLin: "Version Linux", share: "Envoyer le lien à mon PC", copied: "Lien copié", visit: "Visiter la ville",
    towersH: "Une appli, une tour", towersP: "Plus une appli prend de mémoire, plus sa tour est haute. Son logo s'allume au dernier étage. Tu la fermes, la tour s'enfonce dans le sol.",
    open: "Ouvrir une appli", close: "En fermer une",
    roadH: "Les camions partent à l'étranger", roadP: "Quand une appli parle à un serveur américain, un camion américain traverse le pont. Le panneau au bord de l'eau liste les pays.",
    roadN: "Le pays est trouvé sur ton PC, dans une base fournie avec l'appli.",
    wheelH: "La grande roue, c'est ton processeur", wheelP: "Il travaille, elle tourne plus vite. Essaie.", wheelL: "Processeur",
    pauseH: "Tu joues, la ville s'arrête", pauseP: "Dès qu'une fenêtre passe devant, Mégapole ne dessine plus rien et rend une partie de sa mémoire. Sur le PC de test, la carte graphique tombe à 0 %.",
    fps: "images par seconde", pauseOn: "Ouvrir une fenêtre", pauseOff: "Revenir au bureau", game: "Un jeu au hasard", closeWin: "Fermer la fenêtre",
    qualH: "Petit portable ou gros PC", qualP: "Au premier lancement, Mégapole teste ta carte graphique et choisit. Tu peux changer dans le menu, en bas à droite de l'écran.",
    q1: "Économe", q1d: "15 images/s. Choisi d'office sur batterie.", q2: "Équilibré", q2d: "24 images/s, halos légers.", q3: "Beau", q3d: "30 images/s, reflets nets, projecteurs.", q4: "Ultra", q4d: "60 images/s, plus de voitures, image calculée en plus grand.",
    qualN: "Part de carte graphique mesurée bureau affiché, en 1080p, sur une GTX 1650.",
    getH: "Pose ta ville", get: "Télécharger", beta: "bêta",
    winP: "Windows 10 ou 11. Au lancement, Windows peut afficher un écran bleu parce que l'appli n'est pas signée : « Informations complémentaires », puis « Exécuter quand même ».",
    linP: "AppImage pour toutes les distributions, .deb pour Ubuntu et Debian. Testé sur un bureau virtuel seulement : la pause automatique demande une session X11.",
    private: "C'est gratuit. Pas de compte, pas de pub, et l'appli n'envoie rien sur internet : ce qu'elle lit sur ton PC y reste.",
    credits: 'Pays : <a href="https://db-ip.com">IP Geolocation by DB-IP</a>. 3D : <a href="https://threejs.org">three.js</a>. Drapeaux : <a href="https://gitlab.com/catamphetamine/country-flag-icons">country-flag-icons</a>.',
    skip: "Aller au contenu", navTours: "Les tours", navPont: "Le pont", navMarche: "Comment ça marche", navQual: "Qualité", top: "Haut de page",
    kicker: "Fond d'écran 3D pour Windows et Linux", facts: ["Gratuit, sans compte", "0 % de carte graphique en pause", "Rien ne sort de ton PC"],
    towersN: "tours debout", fig1: "Fig. 01, le quartier des applis", fig2: "Fig. 02, le pont vers l'étranger", fig3: "Fig. 03, la grande roue", fig4: "Fig. 04, le bureau, la nuit", fig5: "Fig. 05, même vue, deux niveaux",
    howH: "Comment ça marche", howP: "Toutes les 3 secondes, Mégapole lit ton PC et traduit ce qu'elle voit en ville. Tout se passe chez toi, rien n'est envoyé.",
    colA: "Sur ton PC", colB: "Dans la ville",
    howRows: [["La mémoire d'une appli", "Sa hauteur"], ["Les serveurs qu'elle contacte", "Un camion par pays"], ["Le processeur", "La vitesse de la roue"], ["L'heure qu'il est", "La couleur du ciel"], ["Une fenêtre passe devant", "Tout s'arrête"]],
    compare: "Glisse pour comparer Économe et Ultra",
    altHero: "La ville au coucher du soleil, sur un écran : chaque tour porte le logo d'une appli", altTours: "Gros plan sur les tours des applis, leur logo allumé au dernier étage", altWheel: "La grande roue illuminée la nuit, à côté des tours", altPause: "La ville de nuit vue de loin, projecteurs allumés", altUltra: "La ville de nuit en qualité Ultra", altEco: "La même vue en qualité Économe, plus simple", altPlan: "La ville vue du dessus, comme un plan",
    gWin: "Installer sur Windows", gWinL: ["Télécharge <a href='https://github.com/zero1fi/megapole/releases/latest/download/Megapole-windows.exe'>Megapole-windows.exe</a> et ouvre-le.", "Si un écran bleu « Windows a protégé votre ordinateur » apparaît, clique sur « Informations complémentaires », puis « Exécuter quand même ». Il apparaît parce que signer une appli coûte cher.", "Lance Mégapole depuis le menu Démarrer. La ville se place derrière tes icônes.", "Pour l'avoir à chaque démarrage : clic droit sur l'icône du pont près de l'horloge, « Lancer avec Windows »."],
    gLin: "Installer sur Linux", gLinL: ["<b>AppImage</b> : <code>chmod +x Megapole-linux.AppImage</code> puis <code>./Megapole-linux.AppImage</code>", "<b>Ubuntu, Debian</b> : <code>sudo apt install ./Megapole-linux.deb</code>", "La version Linux est en bêta. Avec Wayland, clique sur la ville pour la réveiller : elle se met en pause dès que tu utilises autre chose.", "Un clic droit sur la ville ouvre le menu, pour régler la qualité ou quitter."],
    gUse: "S'en servir", gUseL: ["Passe la souris sur une tour pour voir son nom.", "Clique dessus pour voir sa mémoire, son processeur et les pays contactés. Tu peux fermer l'appli de là.", "Passe la souris sur un camion pour savoir d'où il vient et où il va.", "Une tour signalée comme à vérifier tourne depuis un dossier temporaire ou Téléchargements. Ce n'est pas forcément grave.", "Clic droit sur l'icône du pont près de l'horloge : qualité, pause, quitter."],
    gFaq: "Questions", gFaqL: [["Est-ce que mes jeux vont ralentir ?", "Non. Dès que le bureau n'est plus au premier plan, la ville arrête de dessiner. Mesuré : 0 % de carte graphique, 0 % de processeur."], ["Combien de mémoire ça prend ?", "Environ 500 Mo quand on la regarde, 340 Mo en pause."], ["Et avec deux écrans ?", "La ville s'affiche sur l'écran principal. L'autre garde ton fond d'écran."], ["Est-ce que l'appli envoie des données ?", "Non, elle ne se connecte à rien. Le pays des serveurs vient d'une base rangée dans l'appli. Le code est <a href='https://github.com/zero1fi/megapole'>sur GitHub</a>."], ["Comment l'enlever ?", "Windows : Paramètres, Applications, Megapole, Désinstaller. Linux : <code>sudo apt remove megapole</code>, ou supprime l'AppImage. Ton ancien fond d'écran revient."]],
  },
  en: {
    title: "Mégapole, the wallpaper that lives with your PC", guideTitle: "Mégapole guide",
    desc: "The 3D wallpaper where every open app is a tower. Free, for Windows and Linux.",
    navGuide: "Guide", navGet: "Download", home: "Home",
    h1: "Your PC is a city", intro: "Mégapole is a 3D wallpaper. Every open app becomes a tower, and the sky follows your local time.",
    getWin: "Download for Windows", getLin: "Linux version", share: "Send the link to my PC", copied: "Link copied", visit: "Look around",
    towersH: "One app, one tower", towersP: "The more memory an app uses, the taller its tower. Its logo lights up on the top floor. Close the app and the tower sinks into the ground.",
    open: "Open an app", close: "Close one",
    roadH: "Trucks head abroad", roadP: "When an app talks to a server in the US, an American truck crosses the bridge. The road sign by the water lists the countries.",
    roadN: "Countries are looked up on your PC, in a database that ships with the app.",
    wheelH: "The big wheel is your CPU", wheelP: "The harder it works, the faster it spins. Give it a try.", wheelL: "CPU",
    pauseH: "Start a game, the city stops", pauseP: "As soon as a window comes to the front, Mégapole stops drawing and hands back some of its memory. On the test PC, GPU use drops to 0%.",
    fps: "frames per second", pauseOn: "Open a window", pauseOff: "Back to the desktop", game: "Some game", closeWin: "Close the window",
    qualH: "Small laptop or big rig", qualP: "On first launch, Mégapole tests your graphics card and picks a level. You can change it from the tray menu, bottom right.",
    q1: "Saver", q1d: "15 fps. Used automatically on battery.", q2: "Balanced", q2d: "24 fps, light glow.", q3: "Pretty", q3d: "30 fps, sharp reflections, searchlights.", q4: "Ultra", q4d: "60 fps, more cars, rendered larger than your screen.",
    qualN: "GPU use measured with the desktop showing, at 1080p, on a GTX 1650.",
    getH: "Build yours", get: "Download", beta: "beta",
    winP: "Windows 10 or 11. Windows may show a blue screen because the app isn't signed: click “More info”, then “Run anyway”.",
    linP: "AppImage for any distro, .deb for Ubuntu and Debian. Only tested on a virtual desktop so far: auto pause needs an X11 session.",
    private: "It's free. No account, no ads, and the app sends nothing over the internet: what it reads on your PC stays there.",
    credits: 'Countries: <a href="https://db-ip.com">IP Geolocation by DB-IP</a>. 3D: <a href="https://threejs.org">three.js</a>. Flags: <a href="https://gitlab.com/catamphetamine/country-flag-icons">country-flag-icons</a>.',
    skip: "Skip to content", navTours: "Towers", navPont: "The bridge", navMarche: "How it works", navQual: "Quality", top: "Back to top",
    kicker: "3D wallpaper for Windows and Linux", facts: ["Free, no account", "0% GPU while paused", "Nothing leaves your PC"],
    towersN: "towers standing", fig1: "Fig. 01, the app district", fig2: "Fig. 02, the bridge out of town", fig3: "Fig. 03, the big wheel", fig4: "Fig. 04, the desktop at night", fig5: "Fig. 05, same view, two levels",
    howH: "How it works", howP: "Every 3 seconds, Mégapole reads your PC and turns what it sees into a city. It all happens on your machine, nothing is sent.",
    colA: "On your PC", colB: "In the city",
    howRows: [["How much memory an app uses", "Its height"], ["The servers it talks to", "One truck per country"], ["CPU load", "How fast the wheel spins"], ["The time of day", "The color of the sky"], ["A window comes to the front", "Everything stops"]],
    compare: "Slide to compare Saver and Ultra",
    altHero: "The city at sunset on a monitor, each tower wearing an app logo", altTours: "Close-up on the app towers, logos lit on the top floor", altWheel: "The big wheel lit up at night next to the towers", altPause: "The city at night from afar, searchlights on", altUltra: "The city at night in Ultra quality", altEco: "The same view in Saver quality, simpler", altPlan: "The city seen from above, like a map",
    gWin: "Install on Windows", gWinL: ["Download <a href='https://github.com/zero1fi/megapole/releases/latest/download/Megapole-windows.exe'>Megapole-windows.exe</a> and open it.", "If you see “Windows protected your PC”, click “More info”, then “Run anyway”. It shows up because signing an app is expensive.", "Start Mégapole from the Start menu. The city slides in behind your icons.", "To get it every time you log in: right-click the bridge icon near the clock, “Start with Windows”."],
    gLin: "Install on Linux", gLinL: ["<b>AppImage</b>: <code>chmod +x Megapole-linux.AppImage</code> then <code>./Megapole-linux.AppImage</code>", "<b>Ubuntu, Debian</b>: <code>sudo apt install ./Megapole-linux.deb</code>", "The Linux version is in beta. On Wayland, click the city to wake it up: it pauses as soon as you use something else.", "Right-click the city for the menu, to set quality or quit."],
    gUse: "Using it", gUseL: ["Hover a tower to see its name.", "Click it for memory, CPU and the countries it talks to. You can close the app from there.", "Hover a truck to see where it comes from and where it's going.", "A tower marked as worth a look runs from a temp or Downloads folder. That's not always a problem.", "Right-click the bridge icon near the clock: quality, pause, quit."],
    gFaq: "Questions", gFaqL: [["Will it slow down my games?", "No. Once the desktop is no longer in front, the city stops drawing. Measured: 0% GPU, 0% CPU."], ["How much memory does it use?", "About 500 MB while you're looking at it, 340 MB paused."], ["What about two screens?", "The city shows on your main screen. The other one keeps its wallpaper."], ["Does it send any data?", "No, it doesn't connect to anything. Server countries come from a database inside the app. The code is <a href='https://github.com/zero1fi/megapole'>on GitHub</a>."], ["How do I remove it?", "Windows: Settings, Apps, Megapole, Uninstall. Linux: <code>sudo apt remove megapole</code>, or delete the AppImage. Your old wallpaper comes back."]],
  },
};
const lang = navigator.languages.some((l) => l.toLowerCase().startsWith("fr")) ? "fr" : "en", TXT = (window.TXT = T[lang]);
const $$ = (s) => [...document.querySelectorAll(s)];
document.documentElement.lang = lang;
document.documentElement.classList.add("js");
document.title = document.body.dataset.page === "guide" ? TXT.guideTitle : TXT.title;
document.querySelector("meta[name=description]").content = TXT.desc;
$$("[data-t]").forEach((e) => (e.textContent = TXT[e.dataset.t]));
$$("[data-h]").forEach((e) => (e.innerHTML = TXT[e.dataset.h]));
$$("[data-l]").forEach((e) => (e.innerHTML = TXT[e.dataset.l].map((x) => `<li>${x}</li>`).join("")));
$$("[data-d]").forEach((e) => (e.innerHTML = TXT[e.dataset.d].map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join("")));
$$("[data-a]").forEach((e) => e.setAttribute(e.tagName === "IMG" ? "alt" : "aria-label", TXT[e.dataset.a]));
$$("[data-rows]").forEach((e) => (e.outerHTML = TXT[e.dataset.rows].map(([a, b]) => `<div class="ligne" role="row" data-r><b role="cell">${a}</b><em role="cell">${b}</em></div>`).join("")));
// Titres decoupes mot par mot pour l'apparition
$$("[data-split]").forEach((e) => { let i = 0; e.innerHTML = e.textContent.split(" ").map((w) => `<span class="m"><span style="--i:${i++}">${w}</span></span>`).join(" "); });
$$("[data-label]").forEach((e) => e.setAttribute("aria-label", TXT[e.dataset.label]));
$$("[data-n]").forEach((e) => (e.textContent = (+e.dataset.n).toLocaleString(lang) + " %"));
// Les heures des legendes, a l'anglaise si besoin
if (lang === "en") $$(".h").forEach((e) => (e.textContent = e.textContent.replace(" h ", ":")));
// Apparitions au defilement : une seule fois, un peu avant que l'element entre
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("vu"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
$$("[data-r], [data-split], .fig, .carte").forEach((e) => seen.observe(e));
// Le titre du haut s'anime des le chargement
document.querySelector(".hero h1, .guide-haut h1")?.classList.add("vu");
// La barre du haut : fond des qu'on descend, se cache en descendant, revient en remontant
const bar = document.querySelector("header");
let lastY = 0;
const onScroll = () => { const y = scrollY; bar.classList.toggle("bas", y > 40); bar.classList.toggle("cache", y > 500 && y > lastY && !bar.contains(document.activeElement)); lastY = y; };
addEventListener("scroll", onScroll, { passive: true }); onScroll();
// Le lien de la section en cours est souligne
const links = $$("header nav a");
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; links.forEach((l) => (l.getAttribute("href") === "#" + e.target.id ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"))); }), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach((s) => spy.observe(s));
// Avant / apres
const cmp = document.querySelector(".comparer");
if (cmp) cmp.querySelector("input").addEventListener("input", (e) => cmp.style.setProperty("--x", e.target.value + "%"));
// Sur telephone on ne peut pas installer : on propose d'envoyer le lien a son PC
const phone = matchMedia("(pointer: coarse)").matches && innerWidth < 820, share = document.querySelector("#partage");
if (share && phone) {
  $$(".pc").forEach((e) => e.remove()); share.hidden = false; document.querySelector(".mobile").hidden = false;
  const url = "https://zero1fi.github.io/megapole/";
  share.onclick = () => (navigator.share ? navigator.share({ title: "Mégapole", url }).catch(() => {}) : navigator.clipboard.writeText(url).then(() => (share.lastElementChild.textContent = TXT.copied)));
} else if (share && /Linux/.test(navigator.userAgent)) {
  const [w, l] = [document.querySelector("[data-os=win]"), document.querySelector("[data-os=lin]")];
  w.classList.add("b"); l.classList.remove("b"); w.before(l);
}
