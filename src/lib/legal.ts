/**
 * INFORMATIONS LÉGALES — À COMPLÉTER AVANT L'OUVERTURE AU PUBLIC.
 *
 * Ce dépôt est public : n'écris AUCUNE information personnelle dans ce fichier.
 * Les valeurs se règlent dans Netlify (Project configuration > Environment variables), sous les noms LEGAL_… ci-dessous.
 * Ne leur donne JAMAIS un nom commençant par VITE_ : elles se retrouveraient dans les fichiers publics du site.
 * Verrou : elles ne sont lues (à la construction, voir vite.config.ts) que si LEGAL_PUBLISH vaut « oui ».
 * Sinon, ou si une valeur est vide, les pages légales affichent « À compléter ».
 */
declare const __LEGAL__: Record<string, string> | undefined;
const env: Record<string, string | undefined> = typeof __LEGAL__ === 'undefined' ? {} : __LEGAL__;

/** La personne qui publie et gère le site (aussi directeur de la publication et responsable des données). */
export const PUBLISHER = {
  /** Prénom et nom */
  name: env['LEGAL_PUBLISHER_NAME'] ?? '',
  /** « Particulier », ou la forme juridique avec le numéro SIREN */
  status: env['LEGAL_PUBLISHER_STATUS'] ?? '',
  /** Adresse postale */
  address: env['LEGAL_PUBLISHER_ADDRESS'] ?? '',
  /** E-mail de contact (sert aussi aux demandes sur les données personnelles) */
  email: env['LEGAL_PUBLISHER_EMAIL'] ?? '',
  /** Téléphone */
  phone: env['LEGAL_PUBLISHER_PHONE'] ?? '',
};

/** La personne qui vend l'abonnement Premium et reçoit les paiements (titulaire du compte Stripe). */
export const SELLER = {
  /** Prénom et nom suivis de « EI » pour une entreprise individuelle ou une micro-entreprise */
  name: env['LEGAL_SELLER_NAME'] ?? '',
  /** Numéro SIRET, et registre d'immatriculation (RCS ou RNE) */
  registration: env['LEGAL_SELLER_REGISTRATION'] ?? '',
  /** Adresse de l'entreprise */
  address: env['LEGAL_SELLER_ADDRESS'] ?? '',
  /** E-mail de contact pour l'abonnement et la rétractation */
  email: env['LEGAL_SELLER_EMAIL'] ?? '',
  /** Téléphone */
  phone: env['LEGAL_SELLER_PHONE'] ?? '',
  /** Mention de TVA, par exemple « TVA non applicable, article 293 B du CGI » si c'est bien le régime choisi */
  vat: env['LEGAL_SELLER_VAT'] ?? '',
  /** Médiateur de la consommation : nom, adresse et site web */
  mediator: env['LEGAL_SELLER_MEDIATOR'] ?? '',
};

export const LEGAL_UPDATED = 'décembre 2026';
export const MISSING = 'À compléter';

export const filled = (value: string) => value.trim().length > 0;
export const show = (value: string) => (filled(value) ? value.trim() : MISSING);
export const legalComplete = () => [...Object.values(PUBLISHER), ...Object.values(SELLER)].every(filled);
