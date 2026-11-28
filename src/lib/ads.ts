export type SidebarAd = {
  id: string;
  /** Lien de la campagne. Remplacez "#" par l'URL réelle. */
  href: string;
  /** Nom affiché du sponsor. */
  sponsor: string;
  title: string;
  text: string;
};

/**
 * Annonces de la colonne de droite.
 * Pour une vraie campagne : remplacez ces objets (ou videz le tableau pour masquer le bloc).
 * Ne changez pas la forme des champs : le composant AdSlot s'en sert tel quel.
 */
export const sidebarAds: SidebarAd[] = [
  {
    id: "demo-librairie",
    href: "#",
    sponsor: "Démo",
    title: "Librairie du Sud",
    text: "Livraison de livres en 48 h. Offre de lancement.",
  },
  {
    id: "demo-cafe",
    href: "#",
    sponsor: "Démo",
    title: "Café Atlas",
    text: "Un café offert pour toute première commande.",
  },
];
