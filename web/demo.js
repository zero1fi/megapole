// De fausses applis avec des logos dessines ici : pour le site et pour travailler dans un navigateur.
const GB = 1 << 30;
const APPS = [
  ["Navigateur", "Browser", 2.6, "#2f7df0", ["US", "DE", "GB"]], ["Jeu", "Game", 3.4, "#e8453c", ["NL"]], ["Musique", "Music", 0.4, "#27b869", ["SE"]],
  ["Messages", "Chat", 0.8, "#7a6cf0", ["US"]], ["Montage", "Video", 1.9, "#f08a2c", []], ["Photos", "Photos", 0.6, "#e0559a", []],
  ["Code", "Code", 1.3, "#18a5b8", ["US"]], ["Notes", "Notes", 0.14, "#f2c230", []], ["Mails", "Mail", 0.3, "#4d8fd6", ["IE"]], ["Dessin", "Draw", 0.5, "#c8503c", []], ["Fichiers", "Files", 0.1, "#d9a441", ["JP"]],
];
const GLYPH = {
  Navigateur: (x) => { x.beginPath(); x.arc(128, 128, 66, 0, 7); x.moveTo(62, 128); x.lineTo(194, 128); x.moveTo(128, 62); x.ellipse(128, 128, 30, 66, 0, -1.57, 4.72); x.stroke(); },
  Jeu: (x) => { x.beginPath(); x.roundRect(52, 88, 152, 84, 42); x.stroke(); x.fillRect(84, 112, 14, 38); x.fillRect(72, 124, 38, 14); x.beginPath(); x.arc(160, 118, 10, 0, 7); x.arc(178, 142, 10, 0, 7); x.fill(); },
  Musique: (x) => { x.beginPath(); x.moveTo(104, 176); x.lineTo(104, 74); x.lineTo(184, 58); x.lineTo(184, 160); x.stroke(); x.beginPath(); x.arc(86, 178, 24, 0, 7); x.arc(166, 162, 24, 0, 7); x.fill(); },
  Messages: (x) => { x.beginPath(); x.roundRect(52, 64, 152, 104, 30); x.fill(); x.beginPath(); x.moveTo(84, 160); x.lineTo(78, 206); x.lineTo(130, 160); x.fill(); },
  Montage: (x) => { x.beginPath(); x.moveTo(92, 62); x.lineTo(196, 128); x.lineTo(92, 194); x.closePath(); x.fill(); },
  Photos: (x) => { x.beginPath(); x.roundRect(50, 78, 156, 112, 18); x.stroke(); x.beginPath(); x.arc(128, 134, 30, 0, 7); x.stroke(); },
  Code: (x) => { x.beginPath(); x.moveTo(100, 78); x.lineTo(50, 128); x.lineTo(100, 178); x.moveTo(156, 78); x.lineTo(206, 128); x.lineTo(156, 178); x.stroke(); },
  Notes: (x) => { x.beginPath(); for (const y of [84, 128, 172]) { x.moveTo(62, y); x.lineTo(y === 172 ? 140 : 194, y); } x.stroke(); },
  Mails: (x) => { x.beginPath(); x.roundRect(48, 74, 160, 112, 14); x.moveTo(52, 82); x.lineTo(128, 142); x.lineTo(204, 82); x.stroke(); },
  Dessin: (x) => { x.beginPath(); x.moveTo(60, 196); x.bezierCurveTo(60, 60, 130, 220, 150, 110); x.bezierCurveTo(156, 70, 190, 60, 198, 60); x.stroke(); },
  Fichiers: (x) => { x.beginPath(); x.moveTo(50, 186); x.lineTo(50, 74); x.lineTo(108, 74); x.lineTo(126, 96); x.lineTo(206, 96); x.lineTo(206, 186); x.closePath(); x.stroke(); },
};
const icons = new Map();

export function demoIcon(path) {
  if (icons.has(path)) return icons.get(path);
  const a = APPS.find((k) => k[0] === path);
  if (!a) return null;
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, a[3]); g.addColorStop(1, `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a[3].slice(i, i + 2), 16) * 0.72))})`);
  x.fillStyle = g; x.beginPath(); x.roundRect(6, 6, 244, 244, 58); x.fill();
  x.fillStyle = x.strokeStyle = "#fff8ec"; x.lineWidth = 17; x.lineCap = x.lineJoin = "round";
  GLYPH[path](x);
  const icon = { w: 256, h: 256, data: x.getImageData(0, 0, 256, 256).data };
  icons.set(path, icon);
  return icon;
}

export function demo(cpu = 25, extra = []) {
  const fr = navigator.language.startsWith("fr");
  return { cpu, net: 6e5, home: "FR", apps: [...APPS.map(([name, en, g, , countries]) => ({ id: name, name: fr ? name : en, path: name, mem: g * GB, cpu: g * 2, window: true, odd: false, countries })), ...extra] };
}
