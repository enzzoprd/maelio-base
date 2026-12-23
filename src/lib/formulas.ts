export type FormulaSubject = 'Mathématiques' | 'Physique' | 'Chimie' | 'Constantes';
export const FORMULA_SUBJECTS: FormulaSubject[] = ['Mathématiques', 'Physique', 'Chimie', 'Constantes'];

export type Formula = { id: string; subject: FormulaSubject; topic: string; name: string; formula: string; note?: string };

type Entry = [subject: FormulaSubject, topic: string, name: string, formula: string, note?: string];

// Niveau lycée et début d'études supérieures. Les notations peuvent varier selon les cours : en cas de doute, ton cours fait foi.
const ENTRIES: Entry[] = [
  // ───────── Mathématiques ─────────
  ['Mathématiques', 'Algèbre', 'Identités remarquables', '(a + b)² = a² + 2ab + b²\n(a − b)² = a² − 2ab + b²\n(a + b)(a − b) = a² − b²'],
  ['Mathématiques', 'Algèbre', 'Puissances', 'aᵐ × aⁿ = aᵐ⁺ⁿ\naᵐ ÷ aⁿ = aᵐ⁻ⁿ\n(aᵐ)ⁿ = aᵐⁿ\na⁻ⁿ = 1 / aⁿ', 'a ≠ 0 pour les puissances négatives.'],
  ['Mathématiques', 'Algèbre', 'Racines carrées', '√(a × b) = √a × √b\n√(a / b) = √a / √b', 'Produit : a ≥ 0 et b ≥ 0. Quotient : a ≥ 0 et b > 0.'],
  ['Mathématiques', 'Algèbre', 'Équation du second degré', 'ax² + bx + c = 0 (a ≠ 0)\nΔ = b² − 4ac\nΔ > 0 : x = (−b ± √Δ) / (2a)\nΔ = 0 : x = −b / (2a)\nΔ < 0 : aucune solution réelle'],
  ['Mathématiques', 'Algèbre', 'Forme canonique', 'ax² + bx + c = a(x − α)² + β\nα = −b / (2a)   β = −Δ / (4a)'],
  ['Mathématiques', 'Algèbre', 'Somme et produit des racines', 'x₁ + x₂ = −b / a\nx₁ × x₂ = c / a'],
  ['Mathématiques', 'Suites', 'Suite arithmétique', 'uₙ = u₀ + n × r\nu₀ + u₁ + … + uₙ = (n + 1)(u₀ + uₙ) / 2', 'r est la raison.'],
  ['Mathématiques', 'Suites', 'Suite géométrique', 'uₙ = u₀ × qⁿ\nu₀ + u₁ + … + uₙ = u₀ × (1 − qⁿ⁺¹) / (1 − q)', 'q est la raison, q ≠ 1.'],
  ['Mathématiques', 'Pourcentages', 'Évolution en pourcentage', 'taux t = (valeur finale − valeur initiale) / valeur initiale\ncoefficient multiplicateur CM = 1 + t\névolution réciproque : 1 / CM'],
  ['Mathématiques', 'Logarithme et exponentielle', 'Logarithme népérien', 'ln(a × b) = ln a + ln b\nln(a / b) = ln a − ln b\nln(aⁿ) = n × ln a\nln(eˣ) = x   e^(ln x) = x', 'a > 0 et b > 0.'],
  ['Mathématiques', 'Logarithme et exponentielle', 'Exponentielle', 'eᵃ⁺ᵇ = eᵃ × eᵇ\n(eᵃ)ⁿ = eⁿᵃ\ne⁻ᵃ = 1 / eᵃ'],
  ['Mathématiques', 'Géométrie', 'Théorème de Pythagore', 'Triangle rectangle : a² + b² = c²', 'c est l’hypoténuse. La réciproque permet de prouver qu’un triangle est rectangle.'],
  ['Mathématiques', 'Géométrie', 'Théorème de Thalès', 'AM / AB = AN / AC = MN / BC', 'M sur (AB), N sur (AC), avec (MN) parallèle à (BC).'],
  ['Mathématiques', 'Trigonométrie', 'Trigonométrie du triangle rectangle', 'cos θ = côté adjacent / hypoténuse\nsin θ = côté opposé / hypoténuse\ntan θ = côté opposé / côté adjacent'],
  ['Mathématiques', 'Trigonométrie', 'Relations fondamentales', 'cos²θ + sin²θ = 1\ntan θ = sin θ / cos θ'],
  ['Mathématiques', 'Trigonométrie', 'Valeurs remarquables', 'θ : 0°, 30°, 45°, 60°, 90°\nsin θ : 0, 1/2, √2/2, √3/2, 1\ncos θ : 1, √3/2, √2/2, 1/2, 0', 'En radians : 0, π/6, π/4, π/3, π/2.'],
  ['Mathématiques', 'Géométrie', 'Aires', 'Triangle : (base × hauteur) / 2\nRectangle : L × l\nDisque : π r²\nTrapèze : (B + b) × h / 2', 'Périmètre d’un cercle : 2π r.'],
  ['Mathématiques', 'Géométrie', 'Volumes', 'Pavé droit : L × l × h\nCylindre : π r² h\nCône : (1/3) π r² h\nPyramide : (1/3) × aire de la base × h\nSphère : (4/3) π r³', 'Aire d’une sphère : 4π r².'],
  ['Mathématiques', 'Géométrie analytique', 'Distance et milieu', 'AB = √((xB − xA)² + (yB − yA)²)\nmilieu de [AB] : ((xA + xB) / 2 ; (yA + yB) / 2)'],
  ['Mathématiques', 'Géométrie analytique', 'Équation d’une droite', 'y = m x + p\nm = (yB − yA) / (xB − xA)', 'm est le coefficient directeur, p l’ordonnée à l’origine.'],
  ['Mathématiques', 'Géométrie analytique', 'Produit scalaire', 'u · v = x x′ + y y′\nu · v = ‖u‖ × ‖v‖ × cos θ'],
  ['Mathématiques', 'Nombres complexes', 'Nombres complexes', 'z = a + ib   i² = −1\n|z| = √(a² + b²)\nz̄ = a − ib   z × z̄ = |z|²\nforme exponentielle : z = r × e^(iθ)'],
  ['Mathématiques', 'Dérivation', 'Dérivées usuelles', '(k)′ = 0   (x)′ = 1\n(xⁿ)′ = n xⁿ⁻¹\n(1/x)′ = −1 / x²\n(√x)′ = 1 / (2√x)\n(eˣ)′ = eˣ   (ln x)′ = 1 / x\n(sin x)′ = cos x   (cos x)′ = −sin x', 'Domaines : (1/x)′ pour x ≠ 0 ; (√x)′ et (ln x)′ pour x > 0.'],
  ['Mathématiques', 'Dérivation', 'Opérations sur les dérivées', '(u + v)′ = u′ + v′\n(k u)′ = k u′\n(u v)′ = u′v + u v′\n(u / v)′ = (u′v − u v′) / v²\n(eᵘ)′ = u′ eᵘ\n(uⁿ)′ = n u′ uⁿ⁻¹\n(ln u)′ = u′ / u', 'u et v dérivables ; v ≠ 0 pour le quotient ; u > 0 pour ln u.'],
  ['Mathématiques', 'Dérivation', 'Tangente à une courbe', 'y = f′(a) × (x − a) + f(a)'],
  ['Mathématiques', 'Intégration', 'Primitives usuelles', '∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C   (n ≠ −1)\n∫ 1/x dx = ln|x| + C\n∫ eˣ dx = eˣ + C\n∫ cos x dx = sin x + C\n∫ sin x dx = −cos x + C'],
  ['Mathématiques', 'Intégration', 'Intégrale et valeur moyenne', '∫ₐᵇ f(x) dx = F(b) − F(a)\nvaleur moyenne : (1 / (b − a)) × ∫ₐᵇ f(x) dx', 'F est une primitive de f.'],
  ['Mathématiques', 'Limites', 'Limites usuelles', 'eˣ / xⁿ → +∞ quand x → +∞\nln x / x → 0 quand x → +∞\n(eˣ − 1) / x → 1 quand x → 0\nsin x / x → 1 quand x → 0', 'Pour sin x / x, x est en radians.'],
  ['Mathématiques', 'Probabilités', 'Probabilités de base', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)\nP(Ā) = 1 − P(A)\nA et B indépendants : P(A ∩ B) = P(A) × P(B)'],
  ['Mathématiques', 'Probabilités', 'Probabilité conditionnelle', 'P_B(A) = P(A ∩ B) / P(B)', 'P(B) ≠ 0.'],
  ['Mathématiques', 'Probabilités', 'Loi binomiale', 'P(X = k) = C(n, k) × pᵏ × (1 − p)ⁿ⁻ᵏ\nE(X) = n p\nV(X) = n p (1 − p)\nC(n, k) = n! / (k! (n − k)!)', 'X compte les succès sur n répétitions indépendantes, de probabilité de succès p.'],
  ['Mathématiques', 'Probabilités', 'Dénombrement', 'permutations de n éléments : n!\narrangements : A(n, k) = n! / (n − k)!\ncombinaisons : C(n, k) = n! / (k! (n − k)!)'],
  ['Mathématiques', 'Statistiques', 'Moyenne, variance, écart type', 'moyenne : x̄ = (Σ xᵢ) / n\nvariance : V = (1/n) Σ (xᵢ − x̄)² = (1/n) Σ xᵢ² − x̄²\nécart type : σ = √V'],

  // ───────── Physique ─────────
  ['Physique', 'Mécanique', 'Vitesse moyenne', 'v = d / t', '1 m/s = 3,6 km/h.'],
  ['Physique', 'Mécanique', 'Mouvement uniformément accéléré', 'v = v₀ + a t\nx = x₀ + v₀ t + ½ a t²\nv² − v₀² = 2 a (x − x₀)', 'Accélération a constante, mouvement rectiligne.'],
  ['Physique', 'Mécanique', 'Chute libre', 'v = g t\nh = ½ g t²', 'Sans vitesse initiale ni frottements.'],
  ['Physique', 'Mécanique', 'Deuxième loi de Newton', 'ΣF = m × a', 'Forces en N, masse en kg, accélération en m/s².'],
  ['Physique', 'Mécanique', 'Poids', 'P = m × g', 'g ≈ 9,81 N/kg sur Terre.'],
  ['Physique', 'Mécanique', 'Gravitation universelle', 'F = G × m₁ × m₂ / d²'],
  ['Physique', 'Énergie', 'Énergies mécaniques', 'Ec = ½ m v²\nEpp = m g h\nEm = Ec + Epp', 'L’énergie mécanique se conserve en l’absence de frottements.'],
  ['Physique', 'Énergie', 'Travail d’une force', 'W = F × d × cos α\nΔEc = ΣW', 'α : angle entre la force et le déplacement. Théorème de l’énergie cinétique : la variation d’énergie cinétique est égale à la somme des travaux des forces.'],
  ['Physique', 'Énergie', 'Puissance', 'P = W / Δt = E / Δt', 'Puissance en W, énergie en J, durée en s.'],
  ['Physique', 'Mécanique', 'Quantité de mouvement', 'p = m × v'],
  ['Physique', 'Mécanique', 'Mouvement circulaire uniforme', 'v = ω × r\na = v² / r\nT = 2π / ω', 'ω en rad/s.'],
  ['Physique', 'Mécanique', 'Oscillateurs', 'pendule simple : T = 2π √(l / g)\nsystème masse-ressort : T = 2π √(m / k)\nforce de rappel d’un ressort : F = k × Δl', 'Pendule : petites oscillations.'],
  ['Physique', 'Fluides', 'Pression et statique des fluides', 'P = F / S\nP_B − P_A = ρ g (z_A − z_B)\nPoussée d’Archimède : Π = ρ_fluide × V_immergé × g', 'Fluide au repos, z est l’altitude (axe vers le haut). 1 bar = 10⁵ Pa.'],
  ['Physique', 'Fluides', 'Masse volumique et densité', 'ρ = m / V\nd = ρ / ρ_eau'],
  ['Physique', 'Électricité', 'Loi d’Ohm', 'U = R × I', 'Tension en V, résistance en Ω, intensité en A.'],
  ['Physique', 'Électricité', 'Puissance et énergie électriques', 'P = U × I\nE = P × t\neffet Joule : P = R × I²'],
  ['Physique', 'Électricité', 'Lois des circuits', 'loi des nœuds : Σ I entrants = Σ I sortants\nloi des mailles : Σ U = 0\nrésistances en série : R = R₁ + R₂ + …\nrésistances en dérivation : 1/R = 1/R₁ + 1/R₂ + …'],
  ['Physique', 'Électricité', 'Condensateur', 'Q = C × U\nénergie stockée : E = ½ C U²'],
  ['Physique', 'Électricité', 'Loi de Coulomb', 'F = k × |q₁ × q₂| / d²', 'k ≈ 9,0 × 10⁹ N·m²·C⁻².'],
  ['Physique', 'Ondes', 'Ondes et fréquence', 'v = λ × f\nT = 1 / f', 'Dans l’air, le son se propage à environ 340 m/s.'],
  ['Physique', 'Ondes', 'Niveau d’intensité sonore', 'L = 10 × log(I / I₀)', 'I₀ = 10⁻¹² W/m² ; L en dB.'],
  ['Physique', 'Optique', 'Réfraction (Snell-Descartes)', 'n₁ × sin i₁ = n₂ × sin i₂\nn = c / v'],
  ['Physique', 'Optique', 'Lentille mince convergente', '1 / OA′ − 1 / OA = 1 / f′\ngrandissement : γ = A′B′ / AB = OA′ / OA', 'Valeurs algébriques, f′ est la distance focale image.'],
  ['Physique', 'Thermodynamique', 'Énergie thermique', 'Q = m × c × ΔT\nchangement d’état : Q = m × L', 'c : capacité thermique massique, L : chaleur latente.'],
  ['Physique', 'Thermodynamique', 'Gaz parfaits', 'P × V = n × R × T\nT (K) = θ (°C) + 273,15', 'P en Pa, V en m³, T en K.'],
  ['Physique', 'Physique nucléaire', 'Radioactivité', 'N(t) = N₀ × e^(−λ t)\nt½ = ln 2 / λ\nactivité : A = λ × N'],
  ['Physique', 'Physique moderne', 'Énergie du photon et équivalence masse-énergie', 'E = h × ν = h × c / λ\nE = m × c²', 'E = m c² est l’énergie de masse d’un corps au repos.'],

  // ───────── Chimie ─────────
  ['Chimie', 'Quantité de matière', 'Quantité de matière', 'n = m / M\nn = N / N_A\ngaz : n = V / Vm', 'Vm ≈ 24 L/mol à 20 °C et 1 atm (22,4 L/mol à 0 °C).'],
  ['Chimie', 'Solutions', 'Concentrations', 'C = n / V\nCₘ = m / V\nCₘ = C × M', 'C en mol/L, Cₘ en g/L.'],
  ['Chimie', 'Solutions', 'Dilution', 'C_mère × V_mère = C_fille × V_fille\nfacteur de dilution : F = C_mère / C_fille = V_fille / V_mère'],
  ['Chimie', 'Acides et bases', 'pH', 'pH = −log [H₃O⁺]\n[H₃O⁺] = 10⁻ᵖᴴ mol/L'],
  ['Chimie', 'Acides et bases', 'Produit ionique de l’eau', 'Kₑ = [H₃O⁺] × [HO⁻] = 10⁻¹⁴ (à 25 °C)\npH + pOH = 14 (à 25 °C)'],
  ['Chimie', 'Acides et bases', 'Acide faible et pKₐ', 'Kₐ = [A⁻] × [H₃O⁺] / [AH]\npKₐ = −log Kₐ\npH = pKₐ + log([A⁻] / [AH])'],
  ['Chimie', 'Réactions chimiques', 'Avancement et réactif limitant', 'n(réactif) = n₀ − ν × x\nx_max : la plus petite valeur de n₀ / ν parmi les réactifs', 'Le réactif limitant est celui qui s’épuise en premier.'],
  ['Chimie', 'Réactions chimiques', 'Rendement', 'η = n_obtenue / n_max × 100 (en %)'],
  ['Chimie', 'Équilibres', 'Constante d’équilibre', 'a A + b B ⇌ c C + d D\nK = [C]ᶜ × [D]ᵈ / ([A]ᵃ × [B]ᵇ)', 'Concentrations en mol/L à l’équilibre. Avec Qr à la place de K, on prévoit le sens d’évolution : si Qr < K, la réaction évolue dans le sens direct.'],
  ['Chimie', 'Dosages', 'Titrage', 'à l’équivalence, pour a A + b B : C_A × V_A / a = C_B × V_E / b', 'A : espèce titrée (volume V_A). B : réactif titrant (volume versé à l’équivalence V_E).'],
  ['Chimie', 'Spectrophotométrie', 'Loi de Beer-Lambert', 'A = ε × ℓ × C', 'A sans unité, ε en L·mol⁻¹·cm⁻¹, ℓ en cm, C en mol/L.'],
  ['Chimie', 'Conductimétrie', 'Conductance et conductivité', 'G = σ × S / L\nσ = Σ λᵢ × [Xᵢ]'],
  ['Chimie', 'Oxydoréduction', 'Loi de Nernst', 'E = E° + (0,059 / n) × log([Ox] / [Red])', 'À 25 °C, avec E en volts (certains cours arrondissent 0,059 à 0,06).'],
  ['Chimie', 'Électrolyse', 'Quantité d’électricité', 'Q = I × Δt\nn(e⁻) = Q / F', 'F ≈ 96 485 C/mol.'],
  ['Chimie', 'Cinétique', 'Réaction d’ordre 1', '[A](t) = [A]₀ × e^(−k t)\nt½ = ln 2 / k'],
  ['Chimie', 'Cinétique', 'Loi d’Arrhenius', 'k = A × e^(−Ea / (R T))'],
  ['Chimie', 'Quantité de matière', 'Masse molaire moléculaire', 'M = somme des masses molaires atomiques', 'Exemple : M(H₂O) = 2 × 1,0 + 16,0 = 18,0 g/mol.'],

  // ───────── Constantes ─────────
  ['Constantes', 'Physique', 'Vitesse de la lumière dans le vide', 'c = 299 792 458 m/s ≈ 3,00 × 10⁸ m/s'],
  ['Constantes', 'Physique', 'Intensité de la pesanteur', 'g ≈ 9,81 N/kg (m/s²)'],
  ['Constantes', 'Physique', 'Constante gravitationnelle', 'G ≈ 6,674 × 10⁻¹¹ N·m²·kg⁻²'],
  ['Constantes', 'Physique', 'Constante de Planck', 'h ≈ 6,626 × 10⁻³⁴ J·s'],
  ['Constantes', 'Physique', 'Charge élémentaire', 'e ≈ 1,602 × 10⁻¹⁹ C'],
  ['Constantes', 'Physique', 'Constante de Coulomb', 'k ≈ 9,0 × 10⁹ N·m²·C⁻²'],
  ['Constantes', 'Physique', 'Constante de Boltzmann', 'k_B ≈ 1,381 × 10⁻²³ J/K'],
  ['Constantes', 'Physique', 'Masses de l’électron et du proton', 'mₑ ≈ 9,109 × 10⁻³¹ kg\nmₚ ≈ 1,673 × 10⁻²⁷ kg'],
  ['Constantes', 'Physique', 'Zéro absolu', '0 K = −273,15 °C'],
  ['Constantes', 'Chimie', 'Nombre d’Avogadro', 'N_A ≈ 6,022 × 10²³ mol⁻¹'],
  ['Constantes', 'Chimie', 'Constante des gaz parfaits', 'R ≈ 8,314 J·K⁻¹·mol⁻¹'],
  ['Constantes', 'Chimie', 'Constante de Faraday', 'F ≈ 96 485 C/mol'],
  ['Constantes', 'Chimie', 'Volume molaire d’un gaz', 'Vm ≈ 24 L/mol (20 °C, 1 atm)\nVm ≈ 22,4 L/mol (0 °C, 1 atm)'],
  ['Constantes', 'Chimie', 'Masse volumique de l’eau', 'ρ = 1,00 kg/L = 1000 kg/m³'],
];

export const FORMULAS: Formula[] = ENTRIES.map(([subject, topic, name, formula, note], index) => ({
  id: `f${index}`,
  subject,
  topic,
  name,
  formula,
  ...(note ? { note } : {}),
}));

/** Minuscules sans accents : « Dérivée » trouve « derivee ». */
export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function searchFormulas(query: string, subject: FormulaSubject | null): Formula[] {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  return FORMULAS.filter(f => {
    if (subject && f.subject !== subject) return false;
    if (terms.length === 0) return true;
    const haystack = normalizeSearch(`${f.name} ${f.topic} ${f.subject} ${f.formula} ${f.note ?? ''}`);
    return terms.every(term => haystack.includes(term));
  });
}
