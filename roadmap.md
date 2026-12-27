# Maelio — Phase 1
- [x] Design system, French shell, desktop collapse and mobile navigation.
- [x] Empty home and eight section pages; no invented data or account identity.
- [x] Honest unavailable-action states, search and reusable loading skeletons.
- [x] Verify routing, empty-data rules and desktop/mobile accessibility.

# Phase 2 — Comptes
- [x] Inscription, connexion (e-mail + Google), vérification e-mail, mot de passe oublié.
- [x] Rubriques réservées aux comptes connectés ; prénom réel issu du profil.
- [x] Paramètres : prénom, mot de passe, suppression du compte.

# Phase 3 — Espace réel
- [x] Onboarding court (prénom à la première connexion).
- [x] Photo de profil (stockage privé, ajout/retrait dans Paramètres).
- [x] Matières réelles : ajouter, renommer, supprimer.
- [x] Notes réelles : créer, modifier, supprimer, lier à une matière.
- [x] Accueil branché sur les vraies matières et notes.
- [x] Fichiers par matière (upload dans les dossiers).
- [x] Devoirs réels avec dates.
- [x] Recherche réelle dans matières et notes.
- [x] Enregistrement automatique des notes et vérification après changement de page.

# Phases 4 à 9 — Application complète
- [x] Assistant IA, scanner, Révisions (résumé, quiz, cartes), crédits quotidiens.
- [x] Formules & Outils, mode dyslexie, thème sombre, dictée et lecture à voix haute.
- [x] Devoirs : liste, vue calendrier mensuel.
- [x] Premium en mode test Stripe (4,99 €/mois).

# Phase 13 — PWA
- [x] Manifest, icônes, page hors ligne, service worker minimal (sans cache de contenu), invite d'installation.
- [x] Service worker et page hors ligne jamais gardés en cache (netlify.toml).

# Phase 14 — Tests
- [x] Tests des agendas, âges, accès, sécurité des en-têtes, envois d'e-mail, mise en forme des cours, accessibilité, formules et crédits.

# Phase 16 — Conformité UE / France
- [x] Confidentialité, conditions, mentions légales, âge et accord parental (< 15 ans), export des données, suppression du compte, information cookies, FR/EN.
- [ ] Mentions légales : informations d'éditeur et de vendeur à compléter (variables Netlify `LEGAL_*`).

# Reste à faire
- [ ] E-mail du vendredi (nom de domaine et expéditeur nécessaires).
- [ ] Premium en vrais paiements (statut, compte Stripe réel, clés réelles).
- [ ] Publicités récompensées et consentement associé (mises de côté).
