/**
 * Origine de chaque photo du site. À compléter si vous remplacez une image.
 * « ia » = image générée par intelligence artificielle pour la démonstration.
 */
export type Credit = { files: string[]; author?: string; source: 'unsplash' | 'banque' | 'ia'; url?: string; usage: string };

export const CREDITS: Credit[] = [
  { files: ['site/hero.webp'], author: 'Vadim Berg', source: 'unsplash', usage: 'Accueil — Porté en ville' },
  { files: ['produits/portefeuille-anatole-1.webp', 'site/categorie-portefeuilles.webp'], author: 'Konstantin Evdokimov', source: 'unsplash', usage: 'Portefeuille Anatole' },
  { files: ['produits/come-olive-1.webp', 'produits/come-noir-1.webp'], author: 'Ocult Store', source: 'unsplash', usage: 'Porte-monnaie Côme' },
  // Captures fournies sans nom d'auteur : renseignez la source exacte avant une mise en ligne publique.
  { files: ['produits/cabas-lou-1.webp', 'produits/sac-nina-1.webp', 'produits/cartable-iris-1.webp', 'produits/baguette-dune-1.webp'], source: 'banque', usage: 'Cabas Lou, Sac Nina, Cartable Iris, Baguette Dune' },
  {
    files: [
      'site/atelier-mains.webp',
      'site/atelier-lieu.webp',
      'site/apropos-artisan.webp',
      'site/categorie-ceintures.webp',
      'site/categorie-pochettes.webp',
      'site/page-404.webp',
      'og.jpg',
    ],
    source: 'ia',
    usage: 'Atelier, catégories, page 404, image de partage',
  },
  {
    files: [
      'produits/sac-heloise-1.webp',
      'produits/cabas-lou-2.webp',
      'produits/sac-nina-2.webp',
      'produits/cartable-iris-2.webp',
      'produits/besace-mona-1.webp',
      'produits/besace-mona-2.webp',
      'produits/baguette-dune-2.webp',
      'produits/pochette-margaux-1.webp',
      'produits/pochette-margaux-2.webp',
      'produits/trousse-hugo-1.webp',
      'produits/trousse-hugo-2.webp',
      'produits/portefeuille-anatole-2.webp',
      'produits/come-olive-2.webp',
      'produits/come-noir-2.webp',
      'produits/porte-cartes-elie-1.webp',
      'produits/porte-cartes-elie-2.webp',
      'produits/porte-cartes-lin-1.webp',
      'produits/porte-cartes-lin-2.webp',
      'produits/pochette-clemence-cognac-1.webp',
      'produits/pochette-clemence-olive-1.webp',
      'produits/pochette-clemence-2.webp',
      'produits/ceinture-classique-1.webp',
      'produits/ceinture-classique-2.webp',
      'produits/ceinture-classique-3.webp',
      'produits/ceinture-expresso-1.webp',
      'produits/ceinture-expresso-2.webp',
      'produits/ceinture-tressee-1.webp',
      'produits/ceinture-tressee-2.webp',
      'produits/ceinture-fine-1.webp',
      'produits/ceinture-fine-2.webp',
    ],
    source: 'ia',
    usage: 'Fiches produits et modèle 3D de l’accueil (généré avec TRELLIS, licence MIT)',
  },
];
