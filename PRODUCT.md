# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
People on Windows (and some on Linux) who like to customize their PC and want a desktop that looks alive without slowing their games down. They land on the site from a link, often on their phone, and decide in a few seconds whether to download. (Inferred from the brief and the app; not confirmed in an interview.)

## Product Purpose
Mégapole is a free live 3D wallpaper. It turns the PC's state into a night city: each open app becomes a tower bearing its logo, trucks carry the flags of the countries apps talk to, the big wheel spins with CPU load, the sky follows local time. As soon as a window covers the desktop, the city stops drawing. The site's only job: make people want it and download it.

## Positioning
The wallpaper is not a video loop: it reads the real PC every 3 seconds and draws what it sees, locally, with nothing sent online. It pauses to 0% GPU when a window or game is in front (measured on a GTX 1650).

## Operating Context
Visitors compare it with Wallpaper Engine and Lively Wallpaper. They need to see it running, trust that it won't cost performance, and find the download button.

## Capabilities and Constraints
- Windows 10/11 installer (`Megapole-windows.exe`, ~4.5 MB, unsigned: SmartScreen warning). Linux AppImage and .deb in beta, tested on a virtual desktop only.
- Quality levels: Saver, Balanced, Pretty, Ultra, auto-picked at first launch, Saver on battery. Measured GPU at 1080p on GTX 1650: 1.8 %, 8 %, 11.4 %, 42.7 %; 0 % paused.
- Free, no account, no ads, open source on GitHub (zero1fi/megapole).
- Site: static HTML/CSS/JS on GitHub Pages (`docs/`), bilingual FR/EN by browser language, no language button.
- Animations must always play, even with prefers-reduced-motion or Windows animation effects turned off (owner's rule).
- The site background must not be the live wallpaper.

## Brand Commitments
- Name: Mégapole. Logo: two red bridge pylons forming an M with a cream cable (`icon.svg`).
- The site wears the app's world: the night city, the red suspension bridge, blue French motorway signs, amber lit windows, water reflections.
- Voice: short, concrete, informal "tu" in French, natural English. No AI phrasing, never " · " as a separator.

## Evidence on Hand
- Renders from the real app with demo apps (fictional icons): `docs/img/*-1600.webp` (accueil, tours, camions, roue, pause, eco, ultra, aube, plan), `docs/img/nuit.webp`, `docs/img/partage.jpg`.
- Measured performance figures above. No testimonials, no download counts, no press: never invent them.

## Product Principles
- Show the city working before saying anything about it.
- Performance is a promise: every claim must be a measured number.
- One action: download. Everything else supports it.
- Privacy is a feature: nothing leaves the PC.
