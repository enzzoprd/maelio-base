/**
 * INFORMATIONS LÉGALES — À COMPLÉTER AVANT L'OUVERTURE AU PUBLIC.
 *
 * Ce dépôt est public : n'écris AUCUNE information personnelle dans ce fichier.
 * Les valeurs se règlent dans Netlify (Project configuration > Environment variables), sous les noms VITE_LEGAL_… ci-dessous.
 * Elles sont lues à la construction du site : après un changement, il faut republier.
 * Tant qu'une valeur est vide, les pages légales affichent « À compléter » à sa place.
 */
const env = import.meta.env as Record<string, string | undefined>;

/** La personne qui publie et gère le site (aussi directeur de la publication et responsable des données). */
export const PUBLISHER = {
  /** Prénom et nom */
  name: env['VITE_LEGAL_PUBLISHER_NAME'] ?? '',
  /** « Particulier », ou la forme juridique avec le numéro SIREN */
  status: env['VITE_LEGAL_PUBLISHER_STATUS'] ?? '',
  /** Adresse postale */
  address: env['VITE_LEGAL_PUBLISHER_ADDRESS'] ?? '',
  /** E-mail de contact (sert aussi aux demandes sur les données personnelles) */
  email: env['VITE_LEGAL_PUBLISHER_EMAIL'] ?? '',
  /** Téléphone */
  phone: env['VITE_LEGAL_PUBLISHER_PHONE'] ?? '',
};

/** La personne qui vend l'abonnement Premium et reçoit les paiements (titulaire du compte Stripe). */
export const SELLER = {
  /** Prénom et nom suivis de « EI » pour une entreprise individuelle ou une micro-entreprise */
  name: env['VITE_LEGAL_SELLER_NAME'] ?? '',
  /** Numéro SIRET, et registre d'immatriculation (RCS ou RNE) */
  registration: env['VITE_LEGAL_SELLER_REGISTRATION'] ?? '',
  /** Adresse de l'entreprise */
  address: env['VITE_LEGAL_SELLER_ADDRESS'] ?? '',
  /** E-mail de contact pour l'abonnement et la rétractation */
  email: env['VITE_LEGAL_SELLER_EMAIL'] ?? '',
  /** Téléphone */
  phone: env['VITE_LEGAL_SELLER_PHONE'] ?? '',
  /** Mention de TVA, par exemple « TVA non applicable, article 293 B du CGI » si c'est bien le régime choisi */
  vat: env['VITE_LEGAL_SELLER_VAT'] ?? '',
  /** Médiateur de la consommation : nom, adresse et site web */
  mediator: env['VITE_LEGAL_SELLER_MEDIATOR'] ?? '',
};

export const LEGAL_UPDATED = 'décembre 2026';
export const MISSING = 'À compléter';

export const filled = (value: string) => value.trim().length > 0;
export const show = (value: string) => (filled(value) ? value.trim() : MISSING);
export const legalComplete = () => [...Object.values(PUBLISHER), ...Object.values(SELLER)].every(filled);
