/**
 * INFORMATIONS DE L'ÉDITEUR — À COMPLÉTER AVANT L'OUVERTURE AU PUBLIC.
 *
 * Tant qu'un champ est vide, les pages légales affichent « À compléter » à sa place.
 * Remplis ici les quatre champs, puis enregistre le fichier : toutes les pages se mettent à jour.
 *
 *  - name     : ton nom et prénom (particulier) ou la raison sociale (entreprise)
 *  - status   : « Particulier » ou la forme juridique avec le numéro SIREN (ex. « Micro-entreprise, SIREN 123 456 789 »)
 *  - address  : adresse postale de l'éditeur
 *  - email    : adresse e-mail de contact (elle sert aussi à exercer les droits sur les données personnelles)
 *  - vat      : mention de TVA pour l'abonnement Premium (ex. « TVA non applicable, article 293 B du CGI » en micro-entreprise)
 */
export const PUBLISHER = {
  name: '',
  status: '',
  address: '',
  email: '',
  vat: '',
};

export const LEGAL_UPDATED = 'décembre 2026';
export const MISSING = 'À compléter';

export const filled = (value: string) => value.trim().length > 0;
export const show = (value: string) => (filled(value) ? value.trim() : MISSING);
export const publisherComplete = () => Object.values(PUBLISHER).every(filled);
