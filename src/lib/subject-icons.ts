// Icône d'une matière : choisie automatiquement d'après son nom, modifiable à la main.

export const SUBJECT_ICON_KEYS = [
  'calculator', 'atom', 'flask', 'dna', 'globe', 'landmark', 'book', 'languages', 'brain', 'scale', 'briefcase', 'trending',
  'code', 'cpu', 'palette', 'music', 'theater', 'dumbbell', 'heart', 'leaf', 'map', 'pen', 'lightbulb', 'folder',
] as const;
export type SubjectIconKey = (typeof SUBJECT_ICON_KEYS)[number];

export const SUBJECT_ICON_LABELS: Record<SubjectIconKey, string> = {
  calculator: 'Maths', atom: 'Physique', flask: 'Chimie', dna: 'Biologie', globe: 'Géographie', landmark: 'Histoire', book: 'Lettres',
  languages: 'Langues', brain: 'Philosophie / psycho', scale: 'Droit', briefcase: 'Gestion', trending: 'Économie', code: 'Informatique',
  cpu: 'Technologie', palette: 'Arts', music: 'Musique', theater: 'Théâtre', dumbbell: 'Sport', heart: 'Santé', leaf: 'Environnement',
  map: 'Cartes', pen: 'Écriture', lightbulb: 'Idées', folder: 'Dossier',
};

// L'ordre compte : la première règle qui correspond l'emporte (ex. « géométrie » avant « géo »).
const RULES: [SubjectIconKey, string[]][] = [
  ['dumbbell', ['education physique', 'eps', 'sport', 'gym', 'natation', 'football', 'basket', 'danse']],
  ['calculator', ['math', 'algebr', 'geometr', 'statist', 'calcul', 'analys', 'probab', 'arithm', 'trigo']],
  ['flask', ['chimi', 'chemis']],
  ['atom', ['physi', 'mecaniq', 'optiq', 'astro', 'quantiq']],
  ['dna', ['svt', 'biolog', 'genetiq', 'vivant', 'zoolog', 'botaniq', 'anatom']],
  ['heart', ['medec', 'sante', 'infirm', 'pharma', 'secour', 'nutrit', 'health', 'nursing']],
  ['code', ['informat', 'nsi', 'program', 'numeriq', 'code', 'coding', 'web', 'algorithm', 'computer']],
  ['cpu', ['techno', 'ingeni', 'sti', 'electr', 'automat', 'robot', 'engineer']],
  ['landmark', ['histoi', 'histor', 'civiliz', 'civique', 'emc', 'politi']],
  ['globe', ['geo', 'monde', 'world']],
  ['languages', ['anglais', 'espagnol', 'allemand', 'italien', 'chinois', 'japonais', 'arabe', 'russe', 'portugais', 'latin', 'grec', 'langue', 'english', 'spanish', 'german', 'lv1', 'lv2', 'llce']],
  ['book', ['francais', 'french', 'litter', 'lettres', 'lecture', 'grammaire', 'redaction', 'literature']],
  ['brain', ['philo', 'psycho', 'sociolog', 'cognit', 'pedagog']],
  ['scale', ['droit', 'juridiq', 'law', 'legal']],
  ['trending', ['econom', 'marketing', 'financ', 'bourse', 'commerce']],
  ['briefcase', ['gestion', 'compta', 'management', 'entrepr', 'business', 'rh']],
  ['music', ['music', 'musiq', 'chant', 'solfege', 'piano', 'guitare']],
  ['theater', ['theatre', 'cinema', 'drama', 'spectacle']],
  ['palette', ['art', 'dessin', 'plastiq', 'design', 'peinture', 'architect']],
  ['leaf', ['environ', 'ecolog', 'agri', 'jardin', 'climat']],
  ['map', ['cartograph', 'voyage', 'tourisme']],
  ['pen', ['ecriture', 'calligraph', 'journalis', 'dissert']],
];

const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** Choisit une icône d'après le nom de la matière (« Dossier » si rien ne correspond). */
export function guessIcon(name: string): SubjectIconKey {
  const text = normalize(name);
  if (!text) return 'folder';
  const tokens = text.split(' ');
  for (const [key, words] of RULES) {
    for (const word of words) {
      const hit = word.includes(' ') ? text.includes(word) : tokens.some(t => t.startsWith(word));
      if (hit) return key;
    }
  }
  return 'folder';
}

export const isIconKey = (value: unknown): value is SubjectIconKey => typeof value === 'string' && (SUBJECT_ICON_KEYS as readonly string[]).includes(value);

/** L'icône choisie à la main si elle existe, sinon celle déduite du nom. */
export const resolveIcon = (name: string, icon: string | null | undefined): SubjectIconKey => (isIconKey(icon) ? icon : guessIcon(name));
