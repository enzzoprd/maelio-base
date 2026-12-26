/**
 * INFORMATIONS LÉGALES — À COMPLÉTER AVANT L'OUVERTURE AU PUBLIC.
 *
 * Tant qu'un champ est vide, les pages légales affichent « À compléter » à sa place.
 * Ces informations sont publiées sur le site, et ce dépôt est public : chaque personne doit être d'accord avant qu'on les écrive ici.
 */

/** La personne qui publie et gère le site (aussi directeur de la publication et responsable des données). */
export const PUBLISHER = {
  /** Prénom et nom */
  name: '',
  /** « Particulier », ou la forme juridique avec le numéro SIREN */
  status: '',
  /** Adresse postale */
  address: '',
  /** E-mail de contact (sert aussi aux demandes sur les données personnelles) */
  email: '',
  /** Téléphone */
  phone: '',
};

/** La personne qui vend l'abonnement Premium et reçoit les paiements (titulaire du compte Stripe). */
export const SELLER = {
  /** Prénom et nom suivis de « EI » pour une entreprise individuelle ou une micro-entreprise */
  name: '',
  /** Numéro SIRET, et registre d'immatriculation (RCS ou RNE) */
  registration: '',
  /** Adresse de l'entreprise */
  address: '',
  /** E-mail de contact pour l'abonnement et la rétractation */
  email: '',
  /** Téléphone */
  phone: '',
  /** Mention de TVA, par exemple « TVA non applicable, article 293 B du CGI » si c'est bien le régime choisi */
  vat: '',
  /** Médiateur de la consommation : nom, adresse et site web */
  mediator: '',
};

export const LEGAL_UPDATED = 'décembre 2026';
export const MISSING = 'À compléter';

export const filled = (value: string) => value.trim().length > 0;
export const show = (value: string) => (filled(value) ? value.trim() : MISSING);
export const legalComplete = () => [...Object.values(PUBLISHER), ...Object.values(SELLER)].every(filled);
