![Mégapole de nuit](docs/img/nuit.webp)

# Mégapole

Un fond d'écran 3D pour Windows et Linux. Chaque appli ouverte devient une tour.

**[Voir le site et télécharger](https://zero1fi.github.io/megapole/)**

- Plus une appli prend de mémoire, plus sa tour est haute. Les petites sont devant, les grandes derrière.
- Les camions portent le drapeau des pays avec qui tes applis parlent.
- La grande roue tourne au rythme du processeur, le ciel suit l'heure.
- Dès qu'une fenêtre passe devant, tout s'arrête : 0 % de carte graphique.
- Rien ne sort du PC.

| Qualité | Carte graphique (GTX 1650, 1080p) | Images par seconde |
|---|---|---|
| Économe | 1,8 % | 15 |
| Équilibré | 8 % | 24 |
| Beau | 11 % | 30 |
| Ultra | 43 % | 60 |
| En pause | 0 % | 0 |

La version Linux est en bêta : essayée sur un bureau virtuel X11, pas encore sur un vrai PC.

## Compiler

Il faut Node et Rust.

```
npm install
npm run build   # l'appli
npm run site    # la ville du site, dans docs/
```

Windows : `src-tauri/src/win.rs` et `desktop_win.rs`. Linux : `linux.rs` et `desktop_linux.rs`. La ville : `web/`.

## Crédits

[IP Geolocation by DB-IP](https://db-ip.com) (CC BY 4.0), [three.js](https://threejs.org) (MIT), [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT), [Tauri](https://tauri.app).
