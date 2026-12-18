/**
 * Retour visuel immédiat à chaque changement de page : une fine barre cognac
 * en haut de l'écran pendant que la page suivante se prépare.
 * (Les pages Collection et Produit ont leur propre squelette plus détaillé.)
 */
export default function Loading() {
  return (
    <div className="min-h-[60vh]" role="status" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div className="fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden bg-transparent">
        <div className="barre-chargement h-full w-1/3 bg-cognac" />
      </div>
    </div>
  );
}
