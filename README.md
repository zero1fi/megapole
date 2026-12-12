<div align="center">

<a href="https://zero1fi.github.io/megapole/"><img src=".github/assets/banner.svg" width="100%" alt="MÉGAPOLE : un fond d'écran 3D où chaque appli ouverte devient une tour. Windows et Linux." /></a>

[![Télécharger](https://img.shields.io/badge/télécharger-Windows_10_et_11-d3141c?style=for-the-badge&labelColor=0d0b0c&logo=windows&logoColor=ebe5d8)](https://github.com/zero1fi/megapole/releases/latest/download/Megapole-windows.exe)
[![Linux](https://img.shields.io/badge/Linux-bêta-ebe5d8?style=for-the-badge&labelColor=0d0b0c&logo=linux&logoColor=ebe5d8)](https://github.com/zero1fi/megapole/releases/latest)
[![Pause](https://img.shields.io/badge/en_pause-0_%25_de_GPU-ebe5d8?style=for-the-badge&labelColor=0d0b0c)](#第二話--tu-lances-un-jeu-la-ville-sarrête)
[![MIT](https://img.shields.io/badge/licence-MIT-ebe5d8?style=for-the-badge&labelColor=0d0b0c)](LICENSE)

**[⬇ Télécharger pour Windows](https://github.com/zero1fi/megapole/releases/latest/download/Megapole-windows.exe)** &nbsp;&nbsp;┃&nbsp;&nbsp; [Linux](https://github.com/zero1fi/megapole/releases/latest) &nbsp;&nbsp;┃&nbsp;&nbsp; [Le site](https://zero1fi.github.io/megapole/) &nbsp;&nbsp;┃&nbsp;&nbsp; [Le guide](https://zero1fi.github.io/megapole/guide.html)

<br />

<a href="https://zero1fi.github.io/megapole/"><img src="docs/img/nuit.webp" width="880" alt="Mégapole de nuit : les tours des applis avec leur logo, le pont rouge, la grande roue et la lune." /></a>

</div>

<br />

> [!TIP]
> **Un fond d'écran 3D pour ton PC. Chaque appli ouverte y devient une tour.**
> Gratuit, 4,5 Mo. Pas de compte, pas de pub, rien ne sort du PC.

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第一話 — La ville, c'est ton PC

Ce n'est pas une vidéo en boucle : Mégapole lit ton PC toutes les 3 secondes et dessine ce qu'il voit.

<table>
  <tr>
    <td width="50%"><img src="docs/ville/fr-tours.webp" width="100%" alt="Les tours des applis au crépuscule." /></td>
    <td width="50%"><img src="docs/ville/fr-pont.webp" width="100%" alt="Un camion traverse le pont rouge, une étiquette indique son pays." /></td>
  </tr>
  <tr>
    <td><b>Plus une appli prend de mémoire, plus sa tour monte.</b><br /><sub>Son logo s'allume au dernier étage. Quand tu fermes l'appli, la tour s'enfonce dans le sol.</sub></td>
    <td><b>Les camions partent vers les pays que tes applis contactent.</b><br /><sub>Une appli parle à un serveur suédois : un camion suédois traverse le pont. Le pays est trouvé sur ton PC.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/ville/fr-roue.webp" width="100%" alt="La grande roue illuminée la nuit, à côté des tours." /></td>
    <td width="50%"><img src="docs/ville/fr-h17.3.webp" width="100%" alt="La ville au coucher du soleil, les fenêtres qui s'allument." /></td>
  </tr>
  <tr>
    <td><b>La grande roue tourne avec ton processeur.</b><br /><sub>Un export vidéo ou une grosse compilation, et elle s'emballe.</sub></td>
    <td><b>Le ciel suit l'heure de ton PC.</b><br /><sub>Le soleil se couche, les fenêtres s'allument, puis il n'y a plus que la lune.</sub></td>
  </tr>
</table>

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第二話 — Tu lances un jeu, la ville s'arrête

Dès qu'une fenêtre couvre le bureau, Mégapole ne dessine plus rien : **0 % de carte graphique, 0 % de processeur**. Le reste du temps, l'appli choisit le niveau qui va à ta carte graphique, et tu peux le changer près de l'horloge.

| Qualité | Carte graphique (GTX 1650, 1080p) | Images par seconde |
|---|---|---|
| Économe | 1,8 % | 15 |
| Équilibré | 8 % | 24 |
| Beau | 11 % | 30 |
| Ultra | 43 % | 60 |
| En pause | 0 % | 0 |

<sub>Part de carte graphique mesurée en 1080p sur une GTX 1650, bureau affiché. Mémoire : environ 500 Mo quand on regarde la ville, 340 Mo en pause.</sub>

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第三話 — Rien ne sort du PC

Pas de compte, pas de pub. L'appli ne se connecte à rien : le pays des serveurs vient d'une base rangée dans l'appli, et ce qu'elle lit sur ton PC y reste.

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第四話 — Poser la ville sur ton bureau

**Windows 10 et 11**

1. Télécharge **[Megapole-windows.exe](https://github.com/zero1fi/megapole/releases/latest/download/Megapole-windows.exe)** et ouvre-le.
2. Si un écran bleu « Windows a protégé votre ordinateur » apparaît, clique sur **Informations complémentaires**, puis **Exécuter quand même**. Il apparaît parce que signer une appli coûte cher.
3. Lance Mégapole depuis le menu Démarrer. La ville se place derrière tes icônes.
4. Pour l'avoir à chaque démarrage : clic droit sur l'icône du pont près de l'horloge, **Lancer avec Windows**.

**Linux (bêta)**

```
chmod +x Megapole-linux.AppImage && ./Megapole-linux.AppImage   # AppImage
sudo apt install ./Megapole-linux.deb                             # Ubuntu, Debian
```

Testé sur un bureau virtuel X11, pas encore sur un vrai PC. La pause automatique demande une session X11. Avec Wayland, clique sur la ville pour la réveiller.

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第五話 — Questions

<details>
<summary><b>Est-ce que mes jeux vont ralentir ?</b></summary>
<br />
Non. Dès que le bureau n'est plus au premier plan, la ville arrête de dessiner. Mesuré : 0 % de carte graphique, 0 % de processeur.
</details>

<details>
<summary><b>Combien de mémoire ça prend ?</b></summary>
<br />
Environ 500 Mo quand on la regarde, 340 Mo en pause.
</details>

<details>
<summary><b>Et avec deux écrans ?</b></summary>
<br />
La ville s'affiche sur l'écran principal. L'autre garde ton fond d'écran.
</details>

<details>
<summary><b>Est-ce que l'appli envoie des données ?</b></summary>
<br />
Non, elle ne se connecte à rien. Le pays des serveurs vient d'une base rangée dans l'appli.
</details>

<details>
<summary><b>Comment l'enlever ?</b></summary>
<br />
Windows : Paramètres, Applications, Megapole, Désinstaller. Linux : <code>sudo apt remove megapole</code>, ou supprime l'AppImage. Ton ancien fond d'écran revient.
</details>

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第六話 — Compiler

Il faut Node et Rust.

```
npm install
npm run build   # l'appli
npm run site    # la ville du site, dans docs/
```

Windows : `src-tauri/src/win.rs` et `desktop_win.rs`. Linux : `linux.rs` et `desktop_linux.rs`. La ville : `web/`.

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第七話 — Crédits

[IP Geolocation by DB-IP](https://db-ip.com) (CC BY 4.0), [three.js](https://threejs.org) (MIT), [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT), [Tauri](https://tauri.app).

<p align="center"><a href="https://zero1fi.github.io/megapole/"><img src=".github/assets/end.svg" width="100%" alt="To be continued" /></a></p>

<div align="center">

<sub><b>MÉGAPOLE</b> ┃ une ville pour ton bureau, construite par <a href="https://github.com/zero1fi">zero</a><br />Les autres chapitres : <a href="https://github.com/zero1fi/tapis">Tapis</a> ┃ <a href="https://github.com/zero1fi/epure">Épure</a> ┃ <a href="https://github.com/zero1fi/aoze">Aoze</a> ┃ <a href="https://zero1fi.github.io/">le portfolio</a></sub>

</div>
