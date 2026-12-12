// Les pages legales, en francais et en anglais. Chaque page : un titre et des sections [titre, paragraphes].
(() => {
  const fr = navigator.languages.some((l) => l.toLowerCase().startsWith("fr"));
  const GH = "https://github.com/zero1fi/megapole";
  const issues = `<a href="${GH}/issues">${fr ? "les tickets GitHub du projet" : "the project's GitHub issues"}</a>`;
  const maj = fr ? "Mis à jour le 11 décembre 2026." : "Last updated 11 December 2026.";
  const ghAddr = "GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, " + (fr ? "États-Unis" : "USA");
  const mit = `MIT License

Copyright (c) 2026 zero

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

  // Ce qu'il y a dans l'appli et sur le site, avec leur licence
  const parts = [
    ["three.js", "https://threejs.org", "three.js authors", "MIT", fr ? "la ville en 3D" : "the 3D city"],
    ["Tauri", "https://tauri.app", "Tauri Programme", "MIT / Apache-2.0", fr ? "la fenêtre de l'appli" : "the app window"],
    ["sysinfo", "https://github.com/GuillaumeGomez/sysinfo", "Guillaume Gomez", "MIT", fr ? "la mémoire et le processeur des applis" : "app memory and CPU"],
    ["maxminddb", "https://github.com/oschwald/maxminddb-rust", "Gregory Oschwald", "ISC", fr ? "la lecture de la base des pays" : "reading the country database"],
    ["IP to Country Lite", "https://db-ip.com", "DB-IP", "CC BY 4.0", fr ? "le pays des serveurs" : "server countries"],
    ["country-flag-icons", "https://gitlab.com/catamphetamine/country-flag-icons", "catamphetamine", "MIT", fr ? "les drapeaux des camions" : "truck flags"],
    ["Lenis", "https://github.com/darkroomengineering/lenis", "darkroom.engineering", "MIT", fr ? "le défilement doux du site" : "smooth scrolling on the site"],
    ["Big Shoulders", "https://github.com/xotypeco/big_shoulders", "The Big Shoulders Project Authors", "OFL-1.1", fr ? "la police des titres du site" : "the site's headings"],
    ["Overpass", "https://github.com/RedHatOfficial/Overpass", "The Overpass Project Authors", "OFL-1.1", fr ? "la police des textes du site" : "the site's body text"],
  ];
  const list = parts.map(([n, u, a, l, w]) => `<li><a href="${u}">${n}</a>, ${a}. ${l}. <span>${w}</span></li>`).join("");

  const P = {
    mentions: fr ? ["Mentions légales", [
      ["Éditeur", ["Zero (zero1fi sur GitHub), particulier.", "Directeur de la publication : Zero."]],
      ["Hébergement", [`Le site est hébergé par GitHub Pages : ${ghAddr}.`, `Les fichiers à télécharger sont hébergés par GitHub Releases, chez le même hébergeur.`]],
      ["Contact", [`Pour un bug, une idée ou une question : ${issues}.`]],
      ["Propriété intellectuelle", [`Le code de Mégapole est sous <a href="licence.html">licence MIT</a>. Les composants faits par d'autres gardent leur licence, ils sont listés dans les <a href="credits.html">crédits</a>.`, "Les images du site sont des captures de l'appli."]],
      ["Données personnelles", [`Le site et l'appli ne collectent rien. Le détail est dans la <a href="confidentialite.html">politique de confidentialité</a>.`]],
    ]] : ["Legal notice", [
      ["Publisher", ["Zero (zero1fi on GitHub), private individual.", "Publication director: Zero."]],
      ["Hosting", [`The site is hosted by GitHub Pages: ${ghAddr}.`, "Downloads are hosted by GitHub Releases, same host."]],
      ["Contact", [`For a bug, an idea or a question: ${issues}.`]],
      ["Intellectual property", [`Mégapole's code is under the <a href="licence.html">MIT License</a>. Parts made by others keep their own license, listed in the <a href="credits.html">credits</a>.`, "The images on this site are screenshots of the app."]],
      ["Personal data", [`Neither the site nor the app collects anything. Details are in the <a href="confidentialite.html">privacy policy</a>.`]],
    ]],

    confidentialite: fr ? ["Confidentialité", [
      ["En bref", ["Pas de compte, pas de pub, pas de mesure d'audience, pas de cookie. L'appli ne se connecte à rien : ce qu'elle lit sur ton PC y reste."]],
      ["Qui est responsable", [`Zero, éditeur du site et de l'appli. Contact : ${issues}.`]],
      ["Ce que l'appli lit sur ton PC", ["Pour dessiner la ville, Mégapole lit la liste des applis ouvertes, leur mémoire et leur processeur, les adresses des serveurs auxquels elles parlent, et l'état de la batterie sur un portable.", "Le pays d'un serveur est trouvé avec une base de données rangée dans l'appli. Aucune adresse n'est envoyée sur internet, ni à moi, ni à personne."]],
      ["Ce que l'appli enregistre", ["Seulement le niveau de qualité choisi, dans un fichier <code>config.json</code> : <code>%APPDATA%\\io.github.zero1fi.megapole</code> sur Windows, <code>~/.config/io.github.zero1fi.megapole</code> sur Linux.", "L'affichage de la ville passe par WebView2, qui garde son cache dans <code>%LOCALAPPDATA%\\io.github.zero1fi.megapole</code>. Si tu coches « Lancer avec Windows », une entrée de démarrage est ajoutée. Tout part quand tu désinstalles."]],
      ["Mises à jour", [`L'appli ne vérifie pas les mises à jour en ligne. Les nouvelles versions sont sur la page <a href="${GH}/releases">des versions</a>.`]],
      ["Le site", ["Des pages statiques : pas de formulaire, pas de compte, pas de statistiques, pas de cookie, pas de stockage dans ton navigateur. Les polices sont servies par le site lui-même.", `L'hébergeur, GitHub, peut garder des journaux techniques (dont l'adresse IP) pour la sécurité du service, selon sa <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement">déclaration de confidentialité</a>.`]],
      ["Si tu m'écris", ["Les tickets GitHub sont publics et gérés par GitHub. N'y mets pas d'informations personnelles."]],
      ["Transferts hors de l'Union européenne", ["GitHub, Inc. est aux États-Unis et adhère au Data Privacy Framework entre l'Union européenne et les États-Unis."]],
      ["Tes droits", [`Comme je ne collecte rien, je n'ai rien à te rendre ni à effacer. Tu peux quand même me poser une question via ${issues}, ou saisir la <a href="https://www.cnil.fr">CNIL</a>.`]],
      ["Changements", ["Si cette page change, la date en bas change aussi."]],
    ]] : ["Privacy", [
      ["In short", ["No account, no ads, no analytics, no cookies. The app connects to nothing: what it reads on your PC stays there."]],
      ["Who is responsible", [`Zero, publisher of the site and the app. Contact: ${issues}.`]],
      ["What the app reads on your PC", ["To draw the city, Mégapole reads the list of open apps, their memory and CPU use, the addresses of the servers they talk to, and the battery state on a laptop.", "A server's country is looked up in a database shipped inside the app. No address is sent over the internet, not to me, not to anyone."]],
      ["What the app saves", ["Only the quality level you picked, in a <code>config.json</code> file: <code>%APPDATA%\\io.github.zero1fi.megapole</code> on Windows, <code>~/.config/io.github.zero1fi.megapole</code> on Linux.", "The city is shown through WebView2, which keeps its cache in <code>%LOCALAPPDATA%\\io.github.zero1fi.megapole</code>. If you tick “Start with Windows”, a startup entry is added. Everything goes when you uninstall."]],
      ["Updates", [`The app doesn't check for updates online. New versions are on the <a href="${GH}/releases">releases page</a>.`]],
      ["The site", ["Static pages: no forms, no accounts, no stats, no cookies, nothing stored in your browser. Fonts are served by the site itself.", `The host, GitHub, may keep technical logs (including IP addresses) to secure the service, under its <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">privacy statement</a>.`]],
      ["If you write to me", ["GitHub issues are public and run by GitHub. Don't put personal information in them."]],
      ["Transfers outside the EU", ["GitHub, Inc. is in the United States and is certified under the EU-US Data Privacy Framework."]],
      ["Your rights", [`Since I collect nothing, there's nothing to hand over or delete. You can still ask a question through ${issues}, or contact your data protection authority (the <a href="https://www.cnil.fr">CNIL</a> in France).`]],
      ["Changes", ["If this page changes, the date below changes too."]],
    ]],

    conditions: fr ? ["Conditions d'utilisation", [
      ["En bref", ["Mégapole est gratuit, son code est libre sous licence MIT, et il est fourni tel quel."]],
      ["À quoi servent ces conditions", ["Elles encadrent l'utilisation de ce site et de l'appli Mégapole, éditée par Zero (voir les <a href=\"mentions.html\">mentions légales</a>)."]],
      ["Licence", [`Le code est sous <a href="licence.html">licence MIT</a> : tu peux l'utiliser, le modifier et le partager, en gardant la mention de copyright. Les composants faits par d'autres gardent leur licence (voir les <a href="credits.html">crédits</a>). Si ces conditions et la licence MIT se contredisent pour le code de Mégapole, la licence gagne.`]],
      ["Télécharger", [`Les seules sources officielles sont <a href="${GH}/releases">les versions sur GitHub</a> et ce site. L'appli n'est pas encore signée : Windows peut afficher un avertissement au premier lancement.`]],
      ["Ce que fait l'appli", ["Tant qu'elle tourne, Mégapole remplace l'image de ton fond d'écran par la ville. Quand tu la quittes, ton ancien fond revient.", "Depuis une tour, tu peux fermer l'appli correspondante. Fais-le en connaissance de cause : un travail non enregistré dans cette appli sera perdu."]],
      ["Ce qu'il ne faut pas faire", ["Distribuer une version modifiée en la faisant passer pour l'officielle, ou y ajouter du code malveillant."]],
      ["Garantie et responsabilité", ["L'appli est fournie « telle quelle », sans garantie. Dans la limite permise par la loi, je ne suis pas responsable des dommages liés à son utilisation."]],
      ["Disponibilité", ["Le site et les téléchargements peuvent changer ou s'arrêter à tout moment."]],
      ["Liens externes", ["Les liens vers d'autres sites (GitHub, projets cités) mènent vers des services qui ont leurs propres règles."]],
      ["Changements et droit applicable", ["Ces conditions peuvent évoluer, la date en bas suit. Elles sont soumises au droit français."]],
      ["Contact", [issues[0].toUpperCase() + issues.slice(1) + "."]],
    ]] : ["Terms of use", [
      ["In short", ["Mégapole is free, its code is open under the MIT License, and it comes as is."]],
      ["What these terms cover", ["Using this site and the Mégapole app, published by Zero (see the <a href=\"mentions.html\">legal notice</a>)."]],
      ["License", [`The code is under the <a href="licence.html">MIT License</a>: you can use, change and share it, as long as you keep the copyright notice. Parts made by others keep their own license (see the <a href="credits.html">credits</a>). If these terms and the MIT License disagree about Mégapole's code, the license wins.`]],
      ["Downloading", [`The only official sources are <a href="${GH}/releases">the GitHub releases</a> and this site. The app isn't signed yet: Windows may show a warning the first time you run it.`]],
      ["What the app does", ["While it runs, Mégapole shows the city instead of your wallpaper. When you quit, your old wallpaper comes back.", "From a tower you can close the matching app. Do it knowingly: unsaved work in that app will be lost."]],
      ["What not to do", ["Distribute a modified version as if it were the official one, or add malicious code to it."]],
      ["Warranty and liability", ["The app is provided “as is”, without warranty. To the extent the law allows, I'm not liable for damage caused by using it."]],
      ["Availability", ["The site and downloads may change or stop at any time."]],
      ["External links", ["Links to other sites (GitHub, credited projects) lead to services with their own rules."]],
      ["Changes and governing law", ["These terms may change, and the date below follows. They are governed by French law."]],
      ["Contact", [issues[0].toUpperCase() + issues.slice(1) + "."]],
    ]],

    licence: fr ? ["Licence", [
      ["La licence de Mégapole", ["Le code de Mégapole est sous licence MIT."]],
      ["Ce que tu peux faire", ["L'utiliser, le copier, le modifier, le fusionner, le publier, le distribuer, et même le vendre."]],
      ["La seule condition", ["Garder la mention de copyright et le texte de la licence dans les copies."]],
      ["Pas de garantie", ["Le logiciel est fourni tel quel, sans garantie d'aucune sorte."]],
      ["Ce qui a une autre licence", [`Les composants faits par d'autres gardent la leur : MIT, Apache-2.0, ISC, CC BY 4.0 pour la base des pays, OFL-1.1 pour la police. La liste est dans les <a href="credits.html">crédits</a>.`]],
      ["Texte de la licence", [`<pre>${mit}</pre>`]],
    ]] : ["License", [
      ["Mégapole's license", ["Mégapole's code is under the MIT License."]],
      ["What you can do", ["Use, copy, modify, merge, publish, distribute it, and even sell it."]],
      ["The one condition", ["Keep the copyright notice and the license text in copies."]],
      ["No warranty", ["The software is provided as is, with no warranty of any kind."]],
      ["Parts under other licenses", [`Parts made by others keep their own: MIT, Apache-2.0, ISC, CC BY 4.0 for the country database, OFL-1.1 for the typeface. The list is in the <a href="credits.html">credits</a>.`]],
      ["License text", [`<pre>${mit}</pre>`]],
    ]],

    credits: fr ? ["Crédits", [
      ["Les projets derrière Mégapole", [`<ul class="credits">${list}</ul>`, "Pays des serveurs : <a href=\"https://db-ip.com\">IP Geolocation by DB-IP</a>, sous licence CC BY 4.0."]],
    ]] : ["Credits", [
      ["The projects behind Mégapole", [`<ul class="credits">${list}</ul>`, "Server countries: <a href=\"https://db-ip.com\">IP Geolocation by DB-IP</a>, under CC BY 4.0."]],
    ]],
  };

  const page = P[document.body.dataset.page];
  if (!page) return;
  const [titre, secs] = page;
  document.querySelector("[data-titre]").textContent = titre;
  document.querySelector("[data-loi]").innerHTML =
    secs.map(([h, ps]) => `<h2>${h}</h2>` + ps.map((p) => (/^<(pre|ul)/.test(p) ? p : `<p>${p}</p>`)).join("")).join("") + `<p class="maj">${maj}</p>`;
  window.PAGE_TITLE = "Mégapole, " + titre.toLowerCase();
})();
