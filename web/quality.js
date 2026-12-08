// Niveaux de qualite. Chaque ligne est un vrai choix de consommation.
export const LEVELS = {
  //       definition, images/s, lissage, halo, reflet (taille, une image sur n), ombres, voitures, nuages, faisceaux
  eco:    { res: 0.7, fps: 15, msaa: 0, bloom: 0,    mirror: 0.22, every: 4, shadow: 1024, cars: 0.4, clouds: 512,  cloudEvery: 30, beams: 0 },
  normal: { res: 1,   fps: 24, msaa: 2, bloom: 0.25, mirror: 0.33, every: 3, shadow: 2048, cars: 0.7, clouds: 768,  cloudEvery: 12, beams: 0 },
  high:   { res: 1,   fps: 30, msaa: 4, bloom: 0.5,  mirror: 0.5,  every: 2, shadow: 2048, cars: 1,   clouds: 1024, cloudEvery: 6,  beams: 2 },
  ultra:  { res: 1.5, fps: 60, msaa: 4, bloom: 0.5,  mirror: 1,    every: 1, shadow: 4096, cars: 1.8, clouds: 2048, cloudEvery: 2,  beams: 3 },
};
// Le niveau en cours, rempli avant de construire la ville
export const Q = { ...LEVELS.high };
export const setQuality = (name) => Object.assign(Q, LEVELS[name] || LEVELS.normal);

// Mode auto : d'apres le temps mesure pour une image en "normal", en millisecondes
export const levelFor = (ms) => (ms < 2.2 ? "ultra" : ms < 7 ? "high" : ms < 20 ? "normal" : "eco");
