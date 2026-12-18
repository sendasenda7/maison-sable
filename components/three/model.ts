/** Modèle 3D du sac de l'accueil (généré avec TRELLIS puis optimisé : Draco + WebP). */
export const MODEL_URL = '/models/sac-heloise.glb';

/** Logo net posé sur l'avant du sac, à la place du texte flou généré par l'IA. */
export const LOGO_DECAL = '/models/logo-maison-sable.webp';

/**
 * Position du logo dans le repère du modèle (unités du fichier .glb).
 * Si vous changez de modèle, ajustez ces valeurs ou mettez size à [0, 0, 0] pour ne rien afficher.
 */
export const LOGO_PLACEMENT = {
  position: [0, -0.335, 0.16] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
  size: [0.2, 0.06, 0.08] as [number, number, number],
};
