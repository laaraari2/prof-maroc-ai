import { ExamContent } from '../types';

export interface BuiltInExamPreset {
  id: string;
  badge: string;
  titleAr: string;
  titleFr: string;
  subtitleAr: string;
  subtitleFr: string;
  level: string;
  subject: string;
  isInternational: boolean;
  isStandardized?: boolean;
  semester: string;
  examNumber: string;
  topics: string[];
  isCustom?: boolean;
  exam: ExamContent;
}

export const BUILT_IN_EXAM_PRESETS: BuiltInExamPreset[] = [
  {
    id: 'tc-pc-atome-devoir-biof',
    badge: 'Tronc Commun · PC BIOF · مُعدّل وجاهز',
    titleAr: 'فرض مصحح ومنسق (جذع مشترك علمي): الفيزياء والكيمياء — بنية الذرة والأيونات والنظائر',
    titleFr: "Devoir de Physique-Chimie (TC BIOF) : L'atome — Structure, Ions & Isotopes (Corrigé)",
    subtitleAr: 'النسخة المعدلة والمضبوطة علمياً: بنية الذرة، الأيونات، النظائر، ومسألة تركيبية (20 نقطة + التصحيح)',
    subtitleFr: 'Version corrigée et mise en page : Structure, Ions, Isotopes & Synthèse (1h · 20 pts + Corrigé)',
    level: 'الجذع المشترك',
    subject: 'الفيزياء والكيمياء',
    isInternational: true,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: ['Modèle de l’atome'],
    exam: {
      title: "Devoir de Physique-Chimie — Chapitre : L'atome",
      level: 'Tronc Commun Scientifique (BIOF)',
      subject: 'الفيزياء والكيمياء',
      semester: 'Semestre 1',
      duration: '1 heure',
      examNumber: '1',
      instructions:
        "Justifier les réponses, écrire les calculs littéraux avant l'application numérique et respecter les notations scientifiques. On rappelle : $A = Z + N$ et la représentation symbolique d'un noyau est $\\text{}_{Z}^{A}\\text{X}$.",
      questions: [
        {
          points: '4',
          text: `**Structure de l'atome**

On considère un atome neutre $\\text{X}$ dont le noyau contient $19$ protons et $20$ neutrons.

1. Déterminer son numéro atomique $Z$. *(1 pt)*

2. Déterminer son nombre de masse $A$. *(1 pt)*

3. Donner le nombre d'électrons de cet atome. Justifier. *(1 pt)*

4. Écrire sa représentation symbolique sachant que $\\text{X}$ est le potassium ($\\text{K}$). *(1 pt)*`,
          correction: `1. **Numéro atomique $Z$ :** *(1 pt)*
   - Le numéro atomique correspond au nombre de protons dans le noyau : **$Z = 19$**.

2. **Nombre de masse $A$ :** *(1 pt)*
   - $A = Z + N = 19 + 20 = \\mathbf{39}$.

3. **Nombre d'électrons :** *(1 pt)*
   - L'atome est électriquement neutre, donc le nombre d'électrons est égal au nombre de protons : **$19$ électrons**.

4. **Représentation symbolique :** *(1 pt)*
   - Sous la forme $\\text{}_{Z}^{A}\\text{X}$, on écrit : **$\\text{}_{19}^{39}\\text{K}$**.`,
        },
        {
          points: '5',
          text: `**Ions et charges électriques**

Un ion positif $\\text{Y}^{2+}$ possède $18$ électrons et $22$ neutrons.

1. Combien de protons possède-t-il ? Expliquer. *(1,5 pt)*

2. Déterminer son numéro atomique $Z$. *(1 pt)*

3. Calculer son nombre de masse $A$. *(1 pt)*

4. Combien d'électrons l'atome neutre correspondant possède-t-il ? *(1,5 pt)*`,
          correction: `1. **Nombre de protons de l'ion $\\text{Y}^{2+}$ :** *(1,5 pt)*
   - L'ion $\\text{Y}^{2+}$ porte une charge $+2e$ : l'atome neutre a **perdu $2$ électrons**. Le noyau restant inchangé, le nombre de protons vaut : $Z = 18 + 2 = \\mathbf{20\\text{ protons}}$.

2. **Numéro atomique $Z$ :** *(1 pt)*
   - **$Z = 20$** (il s'agit de l'élément calcium $\\text{Ca}$).

3. **Nombre de masse $A$ :** *(1 pt)*
   - $A = Z + N = 20 + 22 = \\mathbf{42}$.

4. **Nombre d'électrons de l'atome neutre :** *(1,5 pt)*
   - L'atome neutre correspondant possède autant d'électrons que de protons, soit **$20$ électrons**.`,
        },
        {
          points: '5',
          text: `**Isotopes**

On considère les deux noyaux suivants : $\\text{}_{17}^{35}\\text{Cl}$ et $\\text{}_{17}^{37}\\text{Cl}$.

1. Déterminer le nombre de protons et de neutrons de chaque noyau. *(2 pts)*

2. Expliquer pourquoi ces deux noyaux représentent des isotopes. *(1,5 pt)*

3. Un troisième noyau possède $18$ protons et $19$ neutrons. Est-il un isotope du chlore ? Justifier. *(1,5 pt)*`,
          correction: `1. **Composition de chaque noyau :** *(2 pts)*
   - Pour $\\text{}_{17}^{35}\\text{Cl}$ : **$17$ protons** et $N = 35 - 17 = \\mathbf{18\\text{ neutrons}}$.
   - Pour $\\text{}_{17}^{37}\\text{Cl}$ : **$17$ protons** et $N = 37 - 17 = \\mathbf{20\\text{ neutrons}}$.

2. **Justification des isotopes :** *(1,5 pt)*
   - Ce sont des isotopes car ils ont le **même numéro atomique $Z = 17$** (même nombre de protons), mais des **nombres de neutrons $N$ différents** (donc des nombres de masse $A$ différents).

3. **Troisième noyau ($18$ protons, $19$ neutrons) :** *(1,5 pt)*
   - Ce noyau possède $Z' = 18 \\neq 17$ (c'est l'argon $\\text{}_{18}^{37}\\text{Ar}$). Comme son numéro atomique est différent de $17$, **ce n'est donc pas un isotope du chlore**.`,
        },
        {
          points: '6',
          text: `**Problème de synthèse**

Un ion inconnu $\\text{X}^{-}$ possède $18$ électrons. Son noyau contient $18$ neutrons.

*Données — Extrait du tableau périodique :* $\\text{S}\\,(Z = 16)$ ; $\\text{Cl}\\,(Z = 17)$ ; $\\text{Ar}\\,(Z = 18)$ ; $\\text{K}\\,(Z = 19)$.

1. Déterminer le nombre de protons de cet ion. *(1,5 pt)*

2. En déduire son numéro atomique $Z$ et identifier l'élément $\\text{X}$ à l'aide du tableau périodique. *(1,5 pt)*

3. Calculer son nombre de masse $A$ et écrire la représentation symbolique du noyau. *(1 pt)*

4. Donner la composition (protons, neutrons, électrons) de l'atome neutre correspondant. *(1 pt)*

5. Expliquer en une phrase pourquoi l'ion porte une charge négative. *(1 pt)*`,
          correction: `1. **Nombre de protons de l'ion $\\text{X}^{-}$ :** *(1,5 pt)*
   - L'ion $\\text{X}^{-}$ porte une charge $-1e$ : il possède un électron de plus que de protons. Donc : nombre de protons $= 18 - 1 = \\mathbf{17}$.

2. **Identification de l'élément $\\text{X}$ :** *(1,5 pt)*
   - **$Z = 17$** ; d'après l'extrait du tableau périodique, l'élément de numéro atomique $17$ est le **chlore ($\\text{Cl}$)**. L'ion est donc l'ion chlorure $\\text{Cl}^{-}$.

3. **Nombre de masse $A$ et symbole :** *(1 pt)*
   - $A = Z + N = 17 + 18 = \\mathbf{35}$. Représentation symbolique du noyau : **$\\text{}_{17}^{35}\\text{Cl}$**.

4. **Composition de l'atome neutre :** *(1 pt)*
   - L'atome neutre correspondant contient **$17$ protons, $18$ neutrons et $17$ électrons**.

5. **Explication de la charge négative :** *(1 pt)*
   - L'ion est négatif parce que l'atome neutre a gagné $1$ électron : il possède un électron de plus ($18\\,e^-$) que le nombre de protons ($17$).

---
**Rappels essentiels :**
- $A = Z + N$ ; $N = A - Z$ ; Atome neutre : nombre d'électrons $e^- = Z$.
- **Ion positif (cation) :** perte d'électrons ; **Ion négatif (anion) :** gain d'électrons.
- **Isotopes :** même $Z$ et nombres de neutrons $N$ différents.`,
        },
      ],
    },
  },
  {
    id: 'tc-pc-biof-s1-c1',
    badge: 'Tronc Commun · BIOF',
    titleAr: 'فرض محروس رقم 1 (جذع مشترك علمي): الفيزياء والكيمياء — الحركة والذرة',
    titleFr: "Contrôle Continu N°1 (TC BIOF) : Physique-Chimie — Mouvement & Atome",
    subtitleAr: 'الحركة، التجاذب الكوني، ونموذج الذرة (20 نقطة مع عناصر الإجابة)',
    subtitleFr: "Le mouvement, la gravitation universelle et modèle de l'atome (20 pts + Corrigé)",
    level: 'الجذع المشترك',
    subject: 'الفيزياء والكيمياء',
    isInternational: true,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: ['La gravitation universelle', 'Le mouvement', 'Modèle de l’atome'],
    exam: {
      title: "Contrôle Continu N°1 — Physique-Chimie (Tronc Commun Scientifique)",
      level: 'Tronc Commun Scientifique (BIOF)',
      subject: 'الفيزياء والكيمياء',
      semester: 'Semestre 1',
      duration: '2 heures',
      examNumber: '1',
      questions: [
        {
          points: '7',
          text: `**Étude du mouvement d'un mobile autoporteur**

Un mobile autoporteur se déplace sur une table horizontale. L'enregistrement des positions successives $M_0, M_1, M_2, M_3, M_4, M_5$ du centre d'inertie du mobile est réalisé pendant des intervalles de temps égaux $\\tau = 40\\text{ ms}$.

On mesure les distances entre les positions successives sur l'axe $(O, \\vec{i})$ :

| Intervalle | $M_0M_1$ | $M_1M_2$ | $M_2M_3$ | $M_3M_4$ | $M_4M_5$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Distance ($\\text{cm}$) | $2{,}4$ | $2{,}4$ | $2{,}4$ | $2{,}4$ | $2{,}4$ |

1. Calculer en $\\text{m/s}$, puis en $\\text{km/h}$, la vitesse moyenne $v_m$ du mobile entre $M_0$ et $M_5$. *(2 pts)*

2. Calculer les vitesses instantanées $v_1$ et $v_3$ aux points $M_1$ et $M_3$. *(2 pts)*

3. En déduire la nature du mouvement du mobile en justifiant votre réponse. *(1,5 pt)*

4. En prenant l'origine des dates ($t = 0\\text{ s}$) à la position $M_1$ d'abscisse $x_1 = 2{,}4\\text{ cm}$, écrire l'équation horaire $x(t)$ du mouvement (en unités SI). *(1,5 pt)*`,
          correction: `1. **Vitesse moyenne entre $M_0$ et $M_5$ :** *(2 pts)*
   - Distance totale : $d = M_0M_5 = 5 \\times 2{,}4\\text{ cm} = 12\\text{ cm} = 0{,}12\\text{ m}$.
   - Durée totale : $\\Delta t = 5\\tau = 5 \\times 40\\text{ ms} = 200\\text{ ms} = 0{,}20\\text{ s}$.
   - $v_m = \\frac{d}{\\Delta t} = \\frac{0{,}12}{0{,}20} = 0{,}60\\text{ m/s}$.
   - En $\\text{km/h}$ : $v_m = 0{,}60 \\times 3{,}6 = 2{,}16\\text{ km/h}$.

2. **Vitesses instantanées $v_1$ et $v_3$ :** *(2 pts)*
   - $v_1 = \\frac{M_0M_2}{2\\tau} = \\frac{4{,}8 \\times 10^{-2}}{2 \\times 0{,}040} = \\frac{0{,}048}{0{,}080} = 0{,}60\\text{ m/s}$.
   - $v_3 = \\frac{M_2M_4}{2\\tau} = \\frac{0{,}048}{0{,}080} = 0{,}60\\text{ m/s}$.

3. **Nature du mouvement :** *(1,5 pt)*
   - La trajectoire est rectiligne (sur l'axe $(O,\\vec{i})$) et les distances parcourues pendant des durées égales $\\tau$ sont constantes ($v = \\text{Cte} = 0{,}60\\text{ m/s}$). Il s'agit donc d'un **mouvement rectiligne uniforme**.

4. **Équation horaire $x(t)$ :** *(1,5 pt)*
   - Pour un mouvement rectiligne uniforme : $x(t) = v \\cdot t + x_0$.
   - À $t = 0\\text{ s}$, le mobile est en $M_1$ donc $x_0 = x_1 = 0{,}024\\text{ m}$ et $v = 0{,}60\\text{ m/s}$.
   - D'où : $x(t) = 0{,}60\\,t + 0{,}024$ (avec $x$ en $\\text{m}$ et $t$ en $\\text{s}$).`,
        },
        {
          points: '6',
          text: `**Interaction gravitationnelle Terre–Lune et poids d'un corps**

On donne : $G = 6{,}67 \\times 10^{-11}\\text{ N}\\cdot\\text{m}^2\\cdot\\text{kg}^{-2}$, masse de la Terre $M_T = 5{,}98 \\times 10^{24}\\text{ kg}$, rayon de la Terre $R_T = 6{,}38 \\times 10^6\\text{ m}$, masse de la Lune $M_L = 7{,}34 \\times 10^{22}\\text{ kg}$, distance entre les centres de la Terre et de la Lune $d = 3{,}84 \\times 10^8\\text{ m}$.

1. Énoncer la loi d'attraction universelle de Newton et donner son expression vectorielle entre deux corps ponctuels $A$ et $B$. *(1,5 pt)*

2. Calculer l'intensité $F_{T/L}$ de la force d'attraction gravitationnelle exercée par la Terre sur la Lune. *(1,5 pt)*

3. Un satellite artificiel de masse $m = 800\\text{ kg}$ évolue à une altitude $h = 620\\text{ km}$ au-dessus de la surface terrestre. Calculer l'intensité de la pesanteur $g(h)$ à cette altitude, puis en déduire le poids $P(h)$ du satellite. *(3 pts)*`,
          correction: `1. **Loi d'attraction universelle :** *(1,5 pt)*
   - Deux corps ponctuels $A$ et $B$ de masses $m_A$ et $m_B$, séparés par une distance $d$, exercent l'un sur l'autre des forces attractives de même intensité :
   $$\\vec{F}_{A/B} = -\\vec{F}_{B/A} = -G \\frac{m_A \\cdot m_B}{d^2} \\vec{u}_{AB}$$

2. **Force exercée par la Terre sur la Lune :** *(1,5 pt)*
   $$F_{T/L} = G \\frac{M_T \\cdot M_L}{d^2} = 6{,}67 \\times 10^{-11} \\times \\frac{5{,}98 \\times 10^{24} \\times 7{,}34 \\times 10^{22}}{(3{,}84 \\times 10^8)^2} \\approx 1{,}99 \\times 10^{20}\\text{ N}$$

3. **Intensité de pesanteur $g(h)$ et poids $P(h)$ :** *(3 pts)*
   - On convertit $h = 620\\text{ km} = 0{,}62 \\times 10^6\\text{ m}$, d'où $R_T + h = 7{,}00 \\times 10^6\\text{ m}$.
   - $g(h) = \\frac{G \\cdot M_T}{(R_T + h)^2} = \\frac{6{,}67 \\times 10^{-11} \\times 5{,}98 \\times 10^{24}}{(7{,}00 \\times 10^6)^2} \\approx 8{,}14\\text{ N/kg}$.
   - Poids du satellite : $P(h) = m \\cdot g(h) = 800 \\times 8{,}14 = 6{,}51 \\times 10^3\\text{ N}$.`,
        },
        {
          points: '7',
          text: `**Structure de l'atome et cortège électronique**

On considère l'atome de soufre de symbole conventionnel $\\text{}_{16}^{32}\\text{S}$.
Données : charge élémentaire $e = 1{,}6 \\times 10^{-19}\\text{ C}$ ; masse d'un nucléon $m_n \\approx m_p = 1{,}67 \\times 10^{-27}\\text{ kg}$.

1. Donner la composition exacte de l'atome de soufre (protons, neutrons, électrons). *(1,5 pt)*

2. Calculer la charge électrique du noyau $Q_{\\text{noyau}}$ et celle du cortège électronique $Q_{\\text{électrons}}$. Que conclure ? *(2 pts)*

3. Calculer la valeur approchée de la masse $m(\\text{S})$ de cet atome. *(1 pt)*

4. Écrire la structure électronique de l'atome de soufre en couches $(K), (L), (M)$ et préciser le nombre de ses électrons de valence. *(1,5 pt)*

5. En captant $2$ électrons pour satisfaire la règle de l'octet, l'atome de soufre forme l'ion sulfure. Donner la formule de cet ion et sa nouvelle structure électronique. *(1 pt)*`,
          correction: `1. **Composition de $\\text{}_{16}^{32}\\text{S}$ :** *(1,5 pt)*
   - Nombre de protons : $Z = 16$.
   - Nombre d'électrons (atome neutre) : $Z = 16$.
   - Nombre de neutrons : $N = A - Z = 32 - 16 = 16$.

2. **Charges électriques :** *(2 pts)*
   - $Q_{\\text{noyau}} = +Z \\cdot e = +16 \\times 1{,}6 \\times 10^{-19} = +2{,}56 \\times 10^{-18}\\text{ C}$.
   - $Q_{\\text{électrons}} = -Z \\cdot e = -2{,}56 \\times 10^{-18}\\text{ C}$.
   - Conclusion : $Q_{\\text{atome}} = Q_{\\text{noyau}} + Q_{\\text{électrons}} = 0\\text{ C}$ ; l'atome est **électriquement neutre**.

3. **Masse approchée de l'atome :** *(1 pt)*
   - La masse des électrons étant négligeable devant celle des nucléons :
   $$m(\\text{S}) \\approx A \\cdot m_p = 32 \\times 1{,}67 \\times 10^{-27} \\approx 5{,}34 \\times 10^{-26}\\text{ kg}$$

4. **Structure électronique de l'atome :** *(1,5 pt)*
   - Pour $Z = 16$ : $(K)^2 (L)^8 (M)^6$.
   - La couche externe $(M)$ possède **$6$ électrons de valence**.

5. **Formation de l'ion sulfure :** *(1 pt)*
   - En gagnant $2$ électrons, l'atome forme l'anion $\\text{S}^{2-}$ ($18$ électrons).
   - Sa structure électronique devient saturée (octet) : $(K)^2 (L)^8 (M)^8$.`,
        },
      ],
    },
  },
  {
    id: 'tc-svt-biof-s1-c1',
    badge: 'Tronc Commun · SVT BIOF',
    titleAr: 'فرض محروس رقم 1 (جذع مشترك علمي): علوم الحياة والأرض — التربة والعوامل التربوية',
    titleFr: 'Contrôle Continu N°1 (TC BIOF) : SVT — Les facteurs édaphiques (le sol)',
    subtitleAr: 'استرداد المعارف والاستدلال العلمي: قوام التربة، النفاذية، جهاز بيرليز، وتوزيع الكائنات الحية',
    subtitleFr: 'Restitution des connaissances & Raisonnement scientifique sur le sol (20 pts)',
    level: 'الجذع المشترك',
    subject: 'علوم الحياة والأرض',
    isInternational: true,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: ['Les facteurs édaphiques (le sol) et la répartition des êtres vivants'],
    exam: {
      title: 'Contrôle Continu N°1 — Sciences de la Vie et de la Terre (TC BIOF)',
      level: 'Tronc Commun Scientifique (BIOF)',
      subject: 'علوم الحياة والأرض',
      semester: 'Semestre 1',
      duration: '2 heures',
      examNumber: '1',
      questions: [
        {
          points: '6',
          text: `**Restitution des connaissances**

1. Définir avec précision les notions suivantes : **Texture du sol**, **Capacité de rétention en eau ($C_r$)**, **Espèce calcifuge (silicicole)**. *(3 pts)*

2. Répondre par **Vrai** ou **Faux** en justifiant brièvement les affirmations fausses : *(3 pts)*
   - a) Le dispositif de Berlèse permet de mesurer la perméabilité d'un sol.
   - b) Un sol argileux présente une grande capacité de rétention en eau et une faible perméabilité.
   - c) L'humification est la transformation de l'humus en sels minéraux par les bactéries.
   - d) Le complexe argilo-humique (CAH) retient les ions minéraux et évite leur lessivage.`,
          correction: `1. **Définitions :** *(3 pts)*
   - **Texture du sol :** composition granulométrique d'un sol, c'est-à-dire les proportions relatives en sables, limons et argiles qui le constituent.
   - **Capacité de rétention en eau ($C_r$) :** volume d'eau maximal que peut retenir un échantillon de sol après ressuyage (égouttage par gravité).
   - **Espèce calcifuge (silicicole) :** plante qui se développe exclusivement sur les sols acides riches en silice et ne tolère pas la présence de calcaire (ex. Chêne-liège).

2. **Vrai / Faux :** *(3 pts)*
   - **a) Faux :** Le dispositif de Berlèse sert à extraire et mettre en évidence la microfaune du sol (qui fuit la chaleur et la lumière).
   - **b) Vrai.**
   - **c) Faux :** La transformation de l'humus en sels minéraux s'appelle la **minéralisation** (l'humification est la transformation de la litière en humus).
   - **d) Vrai.**`,
        },
        {
          points: '8',
          text: `**Propriétés hydriques de trois types de sols**

Pour comparer les propriétés physiques de trois échantillons de sols secs ($S_1$, $S_2$ et $S_3$) de même masse ($100\\text{ g}$), on place chacun dans un entonnoir muni de coton et on verse un volume $V = 100\\text{ mL}$ d'eau. On mesure le temps $t_1$ d'apparition de la première goutte, le temps $t_2$ de fin d'écoulement et le volume $V_1$ d'eau recueillie dans l'éprouvette graduée :

| Échantillon | $t_1$ (s) | $t_2$ (s) | Volume d'eau écoulée $V_1$ (mL) |
| :--- | :---: | :---: | :---: |
| Sol $S_1$ | $10$ | $30$ | $80$ |
| Sol $S_2$ | $35$ | $85$ | $50$ |
| Sol $S_3$ | $120$ | $220$ | $20$ |

1. Calculer pour chaque sol la perméabilité $P = \\frac{V_1}{t_2 - t_1}$ (en $\\text{mL/s}$) et la capacité de rétention en eau $C_r = V - V_1$ (en $\\text{mL}$). *(3 pts)*

2. Sachant que les trois échantillons correspondent à un sol sableux, un sol argileux et un sol limono-humifère, associer chaque sol ($S_1, S_2, S_3$) à sa nature en justifiant. *(3 pts)*

3. Expliquer pourquoi le sol $S_2$ est le plus favorable au développement de la majorité des végétaux cultivés. *(2 pts)*`,
          correction: `1. **Calcul de $P$ et $C_r$ :** *(3 pts)*
   - **Sol $S_1$ :** $P_1 = \\frac{80}{30 - 10} = \\frac{80}{20} = 4\\text{ mL/s}$ ; $C_{r1} = 100 - 80 = 20\\text{ mL}$.
   - **Sol $S_2$ :** $P_2 = \\frac{50}{85 - 35} = \\frac{50}{50} = 1\\text{ mL/s}$ ; $C_{r2} = 100 - 50 = 50\\text{ mL}$.
   - **Sol $S_3$ :** $P_3 = \\frac{20}{220 - 120} = \\frac{20}{100} = 0{,}2\\text{ mL/s}$ ; $C_{r3} = 100 - 20 = 80\\text{ mL}$.

2. **Identification des sols :** *(3 pts)*
   - **$S_1$ = Sol sableux** : très forte perméabilité ($4\\text{ mL/s}$) et très faible rétention ($20\\text{ mL}$) car ses pores sont larges.
   - **$S_2$ = Sol limono-humifère** : perméabilité et rétention en eau moyennes et équilibrées ($1\\text{ mL/s}$ et $50\\text{ mL}$).
   - **$S_3$ = Sol argileux** : très faible perméabilité ($0{,}2\\text{ mL/s}$) et très forte rétention ($80\\text{ mL}$) due aux micropores de l'argile.

3. **Avantage du sol $S_2$ :** *(2 pts)*
   - Le sol limono-humifère $S_2$ évite à la fois le dessèchement rapide (observé dans $S_1$) et l'asphyxie des racines par stagnation d'eau (observée dans $S_3$). Il assure un équilibre optimal entre l'air, l'eau utile et les sels minéraux grâce à son humus.`,
        },
        {
          points: '6',
          text: `**Répartition du Chêne-liège et facteurs chimiques du sol**

Au Maroc, le Chêne-liège (*Quercus suber*) pousse abondamment dans la forêt de la Maâmora (sol siliceux, $\\text{pH} \\approx 5{,}5$), mais est totalement absent des plaines calcaires voisines ($\\text{pH} \\approx 8$). Des expériences de culture de jeunes plants de chêne-liège montrent une absorption normale des ions $\\text{K}^+$ et $\\text{Fe}^{2+}$ en milieu acide sans $\\text{Ca}^{2+}$, alors que la présence d'un excès de $\\text{Ca}^{2+}$ provoque le jaunissement (chlorose) et la mort des plants.

1. Décrire les variations de la répartition du Chêne-liège en fonction de la nature du sol. *(1,5 pt)*

2. Analyser les résultats expérimentaux pour expliquer le mécanisme physiologique responsable de l'absence du Chêne-liège sur les sols calcaires. *(2,5 pts)*

3. Citer deux rôles biologiques des vers de terre et micro-organismes dans l'amélioration de la fertilité d'un sol forestier. *(2 pts)*`,
          correction: `1. **Description :** *(1,5 pt)*
   - Le Chêne-liège se développe uniquement sur les sols siliceux acides ($\\text{pH} \\approx 5{,}5$) et disparaît totalement sur les sols calcaires basiques ($\\text{pH} \\approx 8$).

2. **Explication physiologique :** *(2,5 pts)*
   - L'excès d'ions calcium $\\text{Ca}^{2+}$ dans le sol calcaire bloque l'absorption des ions potassium $\\text{K}^+$ et fer $\\text{Fe}^{2+}$ par les racines du Chêne-liège. Or le fer est indispensable à la synthèse de la chlorophylle : sa carence entraîne la chlorose des feuilles puis la mort de l'arbre.

3. **Rôles biologiques dans la fertilité :** *(2 pts)*
   - **Action mécanique (vers de terre) :** creusement de galeries assurant l'aération, le drainage et le brassage des horizons du sol.
   - **Action chimique (bactéries et champignons) :** décomposition de la litière en humus (humification) puis minéralisation en sels minéraux assimilables par les plantes.`,
        },
      ],
    },
  },
  {
    id: 'tc-math-biof-s1-c1',
    badge: 'Tronc Commun · Math BIOF',
    titleAr: 'Contrôle Continu N°1 (TC BIOF) : Mathématiques — Arithmétique & Vecteurs',
    titleFr: 'Contrôle Continu N°1 (TC BIOF) : Mathématiques — Arithmétique, Ensembles & Vecteurs',
    subtitleAr: 'الحسابيات في N، المجموعات، الحساب المتجهي والإسقاط (20 نقطة مع عناصر الإجابة بالفرنسية)',
    subtitleFr: 'Arithmétique dans N, Ensembles de nombres, Calcul vectoriel et Projection (20 pts)',
    level: 'الجذع المشترك',
    subject: 'الرياضيات',
    isInternational: true,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: ['Notions d’arithmétique dans N', 'Calcul vectoriel et projection dans le plan', 'Les ensembles de nombres N, Z, D, Q, R'],
    exam: {
      title: 'Contrôle Continu N°1 — Mathématiques (Tronc Commun Scientifique BIOF)',
      level: 'Tronc Commun Scientifique (BIOF)',
      subject: 'الرياضيات',
      semester: 'Semestre 1',
      duration: '2 heures',
      examNumber: '1',
      questions: [
        {
          points: '7',
          text: `**Arithmétique dans $\\mathbb{N}$**

1. Déterminer la parité des nombres suivants ($n \\in \\mathbb{N}$) : *(2 pts)*
   - $A = 2n^2 + 6n + 5$
   - $B = n^2 + 5n + 2$

2. Décomposer en produit de facteurs premiers les entiers $a = 360$ et $b = 450$, puis en déduire $\\text{PGCD}(a,b)$ et $\\text{PPCM}(a,b)$. *(2,5 pts)*

3. Simplifier $\\sqrt{\\frac{360}{450}}$ et $\\sqrt{360 \\times 10}$. *(1 pt)*

4. Déterminer les entiers naturels $n$ tels que $\\frac{n + 11}{n + 2} \\in \\mathbb{N}$. *(1,5 pt)*`,
          correction: `1. **Parité de $A$ et $B$ :** *(2 pts)*
   - $A = 2(n^2 + 3n + 2) + 1 = 2k + 1$ ($k \\in \\mathbb{N}$), donc **$A$ est impair**.
   - $B = n(n + 1) + 4n + 2 = 2p + 2(2n + 1)$ ; comme $n(n + 1)$ est le produit de deux entiers consécutifs (donc pair), **$B$ est pair**.

2. **Décomposition, PGCD et PPCM :** *(2,5 pts)*
   - $360 = 2^3 \\times 3^2 \\times 5$ et $450 = 2 \\times 3^2 \\times 5^2$.
   - $\\text{PGCD}(360, 450) = 2 \\times 3^2 \\times 5 = 90$.
   - $\\text{PPCM}(360, 450) = 2^3 \\times 3^2 \\times 5^2 = 1800$.

3. **Simplifications :** *(1 pt)*
   - $\\sqrt{\\frac{360}{450}} = \\sqrt{\\frac{4}{5}} = \\frac{2\\sqrt{5}}{5}$ et $\\sqrt{360 \\times 10} = \\sqrt{3600} = 60$.

4. **Valeurs de $n$ :** *(1,5 pt)*
   - $\\frac{n + 11}{n + 2} = 1 + \\frac{9}{n + 2}$. Pour que ce rapport soit entier, $(n + 2)$ doit diviser $9$.
   - Les diviseurs positifs de $9$ sont $1, 3, 9$. Or $n + 2 \\ge 2$, donc $n + 2 = 3 \\implies n = 1$ ou $n + 2 = 9 \\implies n = 7$. D'où $n \\in \\{1\\,;\\, 7\\}$.`,
        },
        {
          points: '6',
          text: `**Ensembles de nombres, Ordre et Intervalles**

1. Simplifier les expressions suivantes et préciser le plus petit ensemble ($\\mathbb{N}, \\mathbb{Z}, \\mathbb{D}, \\mathbb{Q}, \\mathbb{R}$) auquel chacune appartient : *(2 pts)*
   - $X = \\frac{\\sqrt{48} - \\sqrt{12}}{\\sqrt{3}}$  ;  $Y = \\left(\\frac{1}{2} - \\frac{3}{4}\\right)^2 - \\frac{1}{16}$

2. Soient $x$ et $y$ deux réels tels que $2 \\le x \\le 5$ et $-3 \\le y \\le -1$. Encadrer : *(2,5 pts)*
   - $x + y$  ;  $x - 2y$  ;  $x \\cdot y$

3. Résoudre dans $\\mathbb{R}$ : $|2x - 3| = 5$ et $|x - 1| \\le 3$. *(1,5 pt)*`,
          correction: `1. **Simplifications :** *(2 pts)*
   - $X = \\frac{4\\sqrt{3} - 2\\sqrt{3}}{\\sqrt{3}} = 2 \\in \\mathbb{N}$.
   - $Y = \\left(-\\frac{1}{4}\\right)^2 - \\frac{1}{16} = \\frac{1}{16} - \\frac{1}{16} = 0 \\in \\mathbb{N}$.

2. **Encadrements :** *(2,5 pts)*
   - $-1 \\le x + y \\le 4$.
   - $1 \\le -y \\le 3 \\implies 2 \\le -2y \\le 6 \\implies 4 \\le x - 2y \\le 11$.
   - $2 \\le x \\le 5$ et $1 \\le -y \\le 3 \\implies 2 \\le -xy \\le 15 \\implies -15 \\le x \\cdot y \\le -2$.

3. **Valeur absolue :** *(1,5 pt)*
   - $|2x - 3| = 5 \\iff 2x - 3 = 5$ ou $2x - 3 = -5 \\iff x = 4$ ou $x = -1$ ($S = \\{-1\\,;\\, 4\\}$).
   - $|x - 1| \\le 3 \\iff -3 \\le x - 1 \\le 3 \\iff -2 \\le x \\le 4$ ($S = [-2\\,;\\, 4]$).`,
        },
        {
          points: '7',
          text: `**Calcul vectoriel et projection dans le plan**

Soit $ABC$ un triangle quelconque. On considère les points $E$ et $F$ définis par :
$$\\overrightarrow{AE} = \\frac{1}{3}\\overrightarrow{AB} \\quad \\text{et} \\quad \\overrightarrow{AF} = 3\\overrightarrow{AC}$$

1. Construire une figure claire. *(1 pt)*

2. Exprimer les vecteurs $\\overrightarrow{CE}$ et $\\overrightarrow{BF}$ en fonction de $\\overrightarrow{AB}$ et $\\overrightarrow{AC}$. *(2,5 pts)*

3. En déduire que les droites $(CE)$ et $(BF)$ sont parallèles. *(1,5 pt)*

4. Soit $I$ le milieu de $[BC]$ et $J$ le projeté de $I$ sur $(AC)$ parallèlement à $(AB)$. Montrer que $J$ est le milieu de $[AC]$. *(2 pts)*`,
          correction: `1. **Figure :** *(1 pt)*
   - Construction correcte de $E \\in [AB]$ au tiers à partir de $A$ et de $F$ sur la demi-droite $[AC)$ tel que $AF = 3AC$.

2. **Expressions vectorielles :** *(2,5 pts)*
   - $\\overrightarrow{CE} = \\overrightarrow{CA} + \\overrightarrow{AE} = -\\overrightarrow{AC} + \\frac{1}{3}\\overrightarrow{AB}$.
   - $\\overrightarrow{BF} = \\overrightarrow{BA} + \\overrightarrow{AF} = -\\overrightarrow{AB} + 3\\overrightarrow{AC}$.

3. **Parallélisme $(CE) \\parallel (BF)$ :** *(1,5 pt)*
   - On remarque que $\\overrightarrow{BF} = -3\\left(\\frac{1}{3}\\overrightarrow{AB} - \\overrightarrow{AC}\\right) = -3\\overrightarrow{CE}$.
   - Les vecteurs $\\overrightarrow{BF}$ et $\\overrightarrow{CE}$ sont donc colinéaires, d'où $(CE) \\parallel (BF)$.

4. **Projection du milieu :** *(2 pts)*
   - La projection sur $(AC)$ parallèlement à $(AB)$ conserve le milieu. Le projeté de $B$ est $A$, le projeté de $C$ est $C$, et $I$ est le milieu de $[BC]$. Donc son projeté $J$ est le milieu de $[AC]$.`,
        },
      ],
    },
  },
  {
    id: '3ac-pc-biof-s1-c1',
    badge: '3ème Année Collège · PC BIOF',
    titleAr: 'Contrôle Continu N°1 (3AC BIOF) : Physique-Chimie — Matériaux, Atomes & Ions',
    titleFr: 'Contrôle Continu N°1 (3AC BIOF) : Physique-Chimie — Matériaux, Atomes, Ions & Oxydation',
    subtitleAr: 'المواد والأجسام، الذرات والأيونات، أكسدة الفلزات والمحاليل الحمضية والقاعدية (20 نقطة)',
    subtitleFr: 'Matériaux, Atomes et ions, Oxydation des métaux, Solutions acides et basiques (20 pts)',
    level: 'الثالثة إعدادي',
    subject: 'الفيزياء والكيمياء',
    isInternational: true,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: ['Quelques matériaux au quotidien', 'Les atomes et les ions', 'Oxydation des métaux dans l’air'],
    exam: {
      title: 'Contrôle Continu N°1 — Physique-Chimie (3ème Année Collège BIOF)',
      level: '3ème Année Collège (BIOF)',
      subject: 'الفيزياء والكيمياء',
      semester: 'Semestre 1',
      duration: '1 heure',
      examNumber: '1',
      questions: [
        {
          points: '8',
          text: `**Restitution des connaissances : Matériaux et Atomes**

1. Classer les matériaux suivants en trois familles (Métaux, Matières plastiques, Verres) : *Fer, PVC, Verre à vitre, Aluminium, Polyéthylène (PE), Cuivre*. *(2 pts)*

2. Compléter les phrases suivantes : *(3 pts)*
   - L'atome est électriquement ................ car le nombre de charges positives du ................ est égal au nombre de charges négatives des ................ .
   - Un atome qui perd un ou plusieurs électrons devient un ion ................ appelé ................ .
   - La rouille est une couche poreuse constituée principalement d'................ de formule chimique $\\text{Fe}_2\\text{O}_3$.

3. Répondre par Vrai ou Faux : *(3 pts)*
   - a) Le PVC flotte sur l'eau douce.
   - b) Le cuivre a une couleur rouge-brique et est attiré par l'aimant.
   - c) La couche d'alumine $\\text{Al}_2\\text{O}_3$ protège l'aluminium contre la corrosion en profondeur.`,
          correction: `1. **Classification des matériaux :** *(2 pts)*
   - **Métaux :** Fer, Aluminium, Cuivre.
   - **Matières plastiques :** PVC, Polyéthylène (PE).
   - **Verres :** Verre à vitre.

2. **Complétion :** *(3 pts)*
   - L'atome est électriquement **neutre** ; **noyau** ; **électrons**.
   - Un ion **positif** appelé **cation**.
   - **oxyde de fer III**.

3. **Vrai / Faux :** *(3 pts)*
   - **a) Faux** (sa densité est supérieure à $1$, il coule).
   - **b) Faux** (le cuivre a une couleur rouge-brique mais n'est pas attiré par l'aimant).
   - **c) Vrai.**`,
        },
        {
          points: '7',
          text: `**Atome de fer et ion ferrique**

L'atome de fer $\\text{Fe}$ possède un numéro atomique $Z = 26$. Charge élémentaire $e = 1{,}6 \\times 10^{-19}\\text{ C}$.

1. Déterminer le nombre d'électrons de l'atome de fer et la charge de son noyau en fonction de $e$, puis en Coulombs ($\\text{C}$). *(2,5 pts)*

2. En perdant $3$ électrons, l'atome de fer donne l'ion fer III. Écrire la formule chimique de cet ion. *(1,5 pt)*

3. Déterminer pour cet ion : le nombre d'électrons, la charge du noyau et la charge totale de l'ion en fonction de $e$. *(3 pts)*`,
          correction: `1. **Atome de fer $\\text{Fe}$ :** *(2,5 pts)*
   - Nombre d'électrons : $26$.
   - Charge du noyau : $Q_{\\text{noyau}} = +26\\,e = +26 \\times 1{,}6 \\times 10^{-19} = +4{,}16 \\times 10^{-18}\\text{ C}$.

2. **Formule de l'ion fer III :** *(1,5 pt)*
   - $\\text{Fe}^{3+}$ (cation monoatomique).

3. **Caractéristiques de l'ion $\\text{Fe}^{3+}$ :** *(3 pts)*
   - Nombre d'électrons : $26 - 3 = 23$ électrons.
   - Charge du noyau (inchangée) : $+26\\,e$.
   - Charge totale de l'ion : $Q_{\\text{ion}} = +26\\,e - 23\\,e = +3\\,e$.`,
        },
        {
          points: '5',
          text: `**Oxydation des métaux et sécurité**

1. Écrire l'équation chimique équilibrée de l'oxydation du fer dans le dioxygène humide (formation de la rouille $\\text{Fe}_2\\text{O}_3$) et celle de l'oxydation de l'aluminium (formation de l'alumine $\\text{Al}_2\\text{O}_3$). *(3 pts)*

2. Citer deux moyens efficaces pour protéger les objets en fer contre la rouille. *(2 pts)*`,
          correction: `1. **Équations chimiques équilibrées :** *(3 pts)*
   - Fer : $4\\,\\text{Fe} + 3\\,\\text{O}_2 \\longrightarrow 2\\,\\text{Fe}_2\\text{O}_3$.
   - Aluminium : $4\\,\\text{Al} + 3\\,\\text{O}_2 \\longrightarrow 2\\,\\text{Al}_2\\text{O}_3$.

2. **Protection du fer :** *(2 pts)*
   - Recouvrir le fer d'une couche imperméable (peinture antirouille, vernis, graisse) ou le recouvrir d'un autre métal protecteur comme le zinc (galvanisation).`,
        },
      ],
    },
  },
  {
    id: '3ac-svt-biof-s1-c1',
    badge: '3ème Année Collège · SVT BIOF',
    titleAr: 'Contrôle Continu N°1 (3AC BIOF) : SVT — Aliments, Digestion & Absorption',
    titleFr: 'Contrôle Continu N°1 (3AC BIOF) : SVT — Aliments, Digestion & Absorption intestinale',
    subtitleAr: 'التربية الغذائية، الهضم والامتصاص المعوي مع التجارب والوثائق (20 نقطة)',
    subtitleFr: 'Les aliments, la digestion enzymatique et l’absorption intestinale (20 pts)',
    level: 'الثالثة إعدادي',
    subject: 'علوم الحياة والأرض',
    isInternational: true,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: ['Les aliments et la digestion', 'L’absorption intestinale et les carences alimentaires'],
    exam: {
      title: 'Contrôle Continu N°1 — SVT (3ème Année Collège BIOF)',
      level: '3ème Année Collège (BIOF)',
      subject: 'علوم الحياة والأرض',
      semester: 'Semestre 1',
      duration: '1 heure',
      examNumber: '1',
      questions: [
        {
          points: '8',
          text: `**Restitution des connaissances**

1. Relier chaque aliment simple à son réactif caractéristique et au résultat positif obtenu : *(3 pts)*
   - Amidon  —  Acide nitrique  —  Précipité rouge brique à chaud
   - Protides  —  Liqueur de Fehling  —  Coloration bleu-violette
   - Sucres réducteurs  —  Eau iodée  —  Coloration jaune

2. Définir : **Enzyme digestive**, **Absorption intestinale**, **Ration alimentaire**. *(3 pts)*

3. Citer les deux principales causes des caries dentaires et une règle d'hygiène pour préserver l'appareil digestif. *(2 pts)*`,
          correction: `1. **Correspondance aliments / réactifs :** *(3 pts)*
   - Amidon $\\rightarrow$ Eau iodée $\\rightarrow$ Coloration bleu-violette.
   - Protides $\\rightarrow$ Acide nitrique $\\rightarrow$ Coloration jaune.
   - Sucres réducteurs $\\rightarrow$ Liqueur de Fehling $\\rightarrow$ Précipité rouge brique à chaud.

2. **Définitions :** *(3 pts)*
   - **Enzyme digestive :** substance protéique produite par les glandes digestives qui catalyse la transformation chimique (hydrolyse) des grosses molécules en nutriments simples.
   - **Absorption intestinale :** passage des nutriments de la lumière de l'intestin grêle vers le sang et la lymphe à travers les villosités intestinales.
   - **Ration alimentaire :** quantité et qualité d'aliments nécessaires pour couvrir les besoins quotidiens d'un individu en matière et en énergie.

3. **Hygiène digestive :** *(2 pts)*
   - Causes des caries : excès de sucres et prolifération des bactéries produisant des acides qui attaquent l'émail.
   - Prévention : brossage régulier des dents après les repas et alimentation équilibrée.`,
        },
        {
          points: '6',
          text: `**Digestion in vitro de l'amidon**

On place deux tubes à essai dans un bain-marie à $37^\\circ\\text{C}$ pendant $20\\text{ minutes}$ :
- **Tube A :** Empois d'amidon + eau distillée.
- **Tube B :** Empois d'amidon + salive fraîche.

À la fin de l'expérience, on effectue le test à l'eau iodée et le test à la liqueur de Fehling à chaud sur les deux tubes :

| Test | Tube A | Tube B |
| :--- | :--- | :--- |
| Eau iodée | Coloration bleu-violette | Pas de coloration (jaunâtre) |
| Liqueur de Fehling | Pas de précipité | Précipité rouge brique |

1. Pourquoi maintient-on les tubes à une température de $37^\\circ\\text{C}$ ? *(1,5 pt)*

2. Interpréter les résultats observés dans le tube A et le tube B. *(3 pts)*

3. Écrire la réaction simplifiée de cette digestion chimique dans la bouche. *(1,5 pt)*`,
          correction: `1. **Température de $37^\\circ\\text{C}$ :** *(1,5 pt)*
   - $37^\\circ\\text{C}$ correspond à la température corporelle humaine, température optimale d'activité de l'amylase salivaire.

2. **Interprétation :** *(3 pts)*
   - **Tube A (témoin) :** l'amidon est toujours présent et aucun sucre réducteur n'est apparu ; l'eau seule ne digère pas l'amidon.
   - **Tube B :** l'amidon a disparu et a été transformé en un sucre réducteur (le maltose) sous l'action de l'amylase contenue dans la salive.

3. **Réaction chimique :** *(1,5 pt)*
   $$\\text{Amidon} + \\text{Eau} \\xrightarrow{\\text{Amylase salivaire (37°C)}} \\text{Maltose}$$`,
        },
        {
          points: '6',
          text: `**Structure et rôle de l'intestin grêle**

La paroi interne de l'intestin grêle chez l'Homme présente de nombreux replis recouverts de millions de villosités intestinales, offrant une surface d'échange totale d'environ $250\\text{ m}^2$ et une riche vascularisation (capillaires sanguins et chylifère central).

1. Expliquer en quoi la structure de la paroi intestinale favorise l'absorption des nutriments. *(2 pts)*

2. Préciser la voie d'absorption (sanguine ou lymphatique) empruntée par : le glucose, les acides gras + glycérol, les acides aminés. *(3 pts)*

3. Quelle carence alimentaire est liée à un manque de vitamine D et de calcium chez l'enfant ? *(1 pt)*`,
          correction: `1. **Adaptation à l'absorption :** *(2 pts)*
   - La très grande surface d'échange ($250\\text{ m}^2$), la finesse de la paroi des villosités (une seule couche de cellules épithéliales) et la riche irrigation par les capillaires sanguins et lymphatiques facilitent le passage rapide des nutriments.

2. **Voies d'absorption :** *(3 pts)*
   - **Voie sanguine :** glucose et acides aminés (ainsi que l'eau et les sels minéraux).
   - **Voie lymphatique :** acides gras et glycérol (lipides).

3. **Carence alimentaire :** *(1 pt)*
   - Le **rachitisme** (déformation osseuse due au déficit en calcium et vitamine D).`,
        },
      ],
    },
  },
  {
    id: '3ac-math-biof-s1-c1',
    badge: '3ème Année Collège · Math BIOF',
    titleAr: 'Contrôle Continu N°1 (3AC BIOF) : Mathématiques — Algèbre & Thalès',
    titleFr: 'Contrôle Continu N°1 (3AC BIOF) : Mathématiques — Algèbre & Thalès',
    subtitleAr: 'النشر والتعميل، القوى، الجذور المربعة، ومبرهنة طاليس (20 نقطة + التصحيح بالفرنسية)',
    subtitleFr: 'Identités remarquables, Puissances, Racines carrées et Théorème de Thalès (20 pts)',
    level: 'الثالثة إعدادي',
    subject: 'الرياضيات',
    isInternational: true,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: [
      'Développement, factorisation et identités remarquables',
      'Puissances et racines carrées',
      'Théorème de Thalès',
    ],
    exam: {
      title: 'Contrôle Continu N°1 — Mathématiques (3ème Année Collège BIOF)',
      level: '3ème Année Collège (BIOF)',
      subject: 'الرياضيات',
      semester: 'Semestre 1',
      duration: '2 heures',
      examNumber: '1',
      questions: [
        {
          points: '6',
          text: `**Développement, factorisation et identités remarquables**

1. Développer et simplifier les expressions suivantes : *(2,5 pts)*
   - $A = (2x - 3)^2 + (x + 5)(x - 5)$
   - $B = (\\sqrt{5} - 2)^2 - 4(1 - \\sqrt{5})$

2. Factoriser les expressions suivantes : *(3,5 pts)*
   - $C = 9x^2 - 16$
   - $D = 4x^2 + 12x + 9$
   - $E = (3x - 1)^2 - (x + 2)^2$`,
          correction: `1. **Développement et simplification :** *(2,5 pts)*
   - $A = (4x^2 - 12x + 9) + (x^2 - 25) = 5x^2 - 12x - 16$.
   - $B = (5 - 4\\sqrt{5} + 4) - 4 + 4\\sqrt{5} = 9 - 4 = 5$.

2. **Factorisation :** *(3,5 pts)*
   - $C = (3x)^2 - 4^2 = (3x - 4)(3x + 4)$.
   - $D = (2x)^2 + 2(2x)(3) + 3^2 = (2x + 3)^2$.
   - $E = [(3x - 1) - (x + 2)][(3x - 1) + (x + 2)] = (2x - 3)(4x + 1)$.`,
        },
        {
          points: '7',
          text: `**Racines carrées et puissances**

1. Simplifier au maximum les expressions suivantes : *(3 pts)*
   - $F = \\sqrt{48} + 2\\sqrt{27} - 3\\sqrt{12}$
   - $G = \\frac{10^5 \\times (10^{-2})^3}{10^{-4}}$

2. Rendre rationnel le dénominateur des nombres suivants : *(2 pts)*
   - $H = \\frac{6}{\\sqrt{3}}$  ;  $K = \\frac{4}{\\sqrt{7} - \\sqrt{3}}$

3. Résoudre dans $\\mathbb{R}$ les équations suivantes : *(2 pts)*
   - $x^2 = 16$  ;  $2x^2 - 10 = 0$`,
          correction: `1. **Simplification :** *(3 pts)*
   - $F = 4\\sqrt{3} + 2(3\\sqrt{3}) - 3(2\\sqrt{3}) = (4 + 6 - 6)\\sqrt{3} = 4\\sqrt{3}$.
   - $G = \\frac{10^5 \\times 10^{-6}}{10^{-4}} = \\frac{10^{-1}}{10^{-4}} = 10^{-1 - (-4)} = 10^3 = 1000$.

2. **Rendre le dénominateur rationnel :** *(2 pts)*
   - $H = \\frac{6\\sqrt{3}}{\\sqrt{3}\\cdot\\sqrt{3}} = \\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}$.
   - $K = \\frac{4(\\sqrt{7} + \\sqrt{3})}{(\\sqrt{7} - \\sqrt{3})(\\sqrt{7} + \\sqrt{3})} = \\frac{4(\\sqrt{7} + \\sqrt{3})}{7 - 3} = \\sqrt{7} + \\sqrt{3}$.

3. **Résolution d'équations :** *(2 pts)*
   - $x^2 = 16 > 0$ donc $x = 4$ ou $x = -4$ ($S = \\{-4\\,;\\, 4\\}$).
   - $2x^2 = 10 \\iff x^2 = 5 > 0$ donc $x = \\sqrt{5}$ ou $x = -\\sqrt{5}$ ($S = \\{-\\sqrt{5}\\,;\\, \\sqrt{5}\\}$).`,
        },
        {
          points: '7',
          text: `**Théorème de Thalès direct et réciproque**

Soit $ABC$ un triangle tel que $AB = 6\\text{ cm}$, $AC = 9\\text{ cm}$ et $BC = 7{,}5\\text{ cm}$.
Soit $M \\in [AB]$ tel que $AM = 4\\text{ cm}$, et $N \\in [AC]$ tel que $(MN) \\parallel (BC)$.

1. Faire une figure soignée. *(1 pt)*

2. Calculer les longueurs $AN$ et $MN$. *(3 pts)*

3. Soit $P \\in [BC]$ tel que $BP = 2{,}5\\text{ cm}$. Montrer que la droite $(MP)$ est parallèle à la droite $(AC)$. *(3 pts)*`,
          correction: `1. **Figure géométrique :** *(1 pt)*
   - Construction exacte du triangle $ABC$ avec $M \\in [AB]$ ($AM = 4\\text{ cm}$) et $(MN) \\parallel (BC)$.

2. **Calcul de $AN$ et $MN$ :** *(3 pts)*
   - Dans le triangle $ABC$, $M \\in [AB]$, $N \\in [AC]$ et $(MN) \\parallel (BC)$. D'après le théorème de Thalès direct :
   $$\\frac{AM}{AB} = \\frac{AN}{AC} = \\frac{MN}{BC}$$
   - Soit $\\frac{4}{6} = \\frac{AN}{9} = \\frac{MN}{7{,}5}$, donc $AN = \\frac{4 \\times 9}{6} = 6\\text{ cm}$ et $MN = \\frac{4 \\times 7{,}5}{6} = 5\\text{ cm}$.

3. **Parallélisme $(MP) \\parallel (AC)$ :** *(3 pts)*
   - Dans le triangle $ABC$, $M \\in [BA]$ et $P \\in [BC]$ tels que $BM = AB - AM = 6 - 4 = 2\\text{ cm}$.
   - Calculons les rapports : $\\frac{BM}{BA} = \\frac{2}{6} = \\frac{1}{3}$ et $\\frac{BP}{BC} = \\frac{2{,}5}{7{,}5} = \\frac{1}{3}$.
   - On a $\\frac{BM}{BA} = \\frac{BP}{BC}$ et les points $B, M, A$ sont alignés dans le même ordre que $B, P, C$. D'après la **réciproque du théorème de Thalès**, $(MP) \\parallel (AC)$.`,
        },
      ],
    },
  },
  {
    id: '3ac-math-ar-s1-c1',
    badge: 'الثالثة إعدادي · مسار عادي',
    titleAr: 'فرض محروس رقم 1 (الثالثة إعدادي): الرياضيات — النشر، القوى، الجذور وطاليس',
    titleFr: 'Contrôle N°1 (3AC Arabe) : Mathématiques',
    subtitleAr: 'فرض متدرج في مستوى عالٍ وفق الأطر المرجعية المغربية مع سلم التنقيط وعناصر الإجابة',
    subtitleFr: 'Devoir surveillé complet conforme au programme marocain (20 pts)',
    level: 'الثالثة إعدادي',
    subject: 'الرياضيات',
    isInternational: false,
    semester: 'الدورة الأولى',
    examNumber: '1',
    topics: [
      'الحساب العددي: النشر والتعميل والمتطابقات الهامة',
      'القوى والجذور المربعة',
      'مبرهنة طاليس',
    ],
    exam: {
      title: 'الفرض المحروس رقم 1 — مادة الرياضيات (الثالثة ثانوي إعدادي)',
      level: 'الثالثة ثانوي إعدادي',
      subject: 'الرياضيات',
      semester: 'الدورة الأولى',
      duration: 'ساعتان',
      examNumber: '1',
      questions: [
        {
          points: '6',
          text: `**الحساب العددي: النشر والتعميل والمتطابقات الهامة**

1. انشر وبسط التعبيرين التاليين : *(2.5 ن)*
   - $A = (3x - 2)^2 + (x + 4)(x - 4)$
   - $B = (\\sqrt{7} - 1)^2 + 2(\\sqrt{7} - 4)$

2. عمّل التعابير التالية : *(3.5 ن)*
   - $C = 25x^2 - 9$
   - $D = x^2 - 10x + 25$
   - $E = (2x + 3)^2 - (x - 1)^2$`,
          correction: `1. **النشر والتبسيط :** *(2.5 ن)*
   - $A = (9x^2 - 12x + 4) + (x^2 - 16) = 10x^2 - 12x - 12$.
   - $B = (7 - 2\\sqrt{7} + 1) + 2\\sqrt{7} - 8 = 8 - 8 = 0$.

2. **التعميل :** *(3.5 ن)*
   - $C = (5x)^2 - 3^2 = (5x - 3)(5x + 3)$.
   - $D = (x - 5)^2$.
   - $E = [(2x + 3) - (x - 1)][(2x + 3) + (x - 1)] = (x + 4)(3x + 2)$.`,
        },
        {
          points: '7',
          text: `**القوى والجذور المربعة**

1. بسّط ما يلي : *(3 ن)*
   - $F = 2\\sqrt{50} - 3\\sqrt{18} + \\sqrt{8}$
   - $G = \\frac{(10^{-3})^2 \\times 10^8}{10^{-2}}$

2. اجعل مقام كل عدد جذرياً : *(2 ن)*
   - $M = \\frac{10}{\\sqrt{5}}$  ؛  $N = \\frac{6}{\\sqrt{5} - \\sqrt{2}}$

3. حل في $\\mathbb{R}$ المعادلتين التاليتين : *(2 ن)*
   - $x^2 = 25$  ؛  $3x^2 - 21 = 0$`,
          correction: `1. **التبسيط :** *(3 ن)*
   - $F = 2(5\\sqrt{2}) - 3(3\\sqrt{2}) + 2\\sqrt{2} = (10 - 9 + 2)\\sqrt{2} = 3\\sqrt{2}$.
   - $G = \\frac{10^{-6} \\times 10^8}{10^{-2}} = \\frac{10^2}{10^{-2}} = 10^4 = 10000$.

2. **تجدير المقام :** *(2 ن)*
   - $M = \\frac{10\\sqrt{5}}{5} = 2\\sqrt{5}$.
   - $N = \\frac{6(\\sqrt{5} + \\sqrt{2})}{5 - 2} = 2(\\sqrt{5} + \\sqrt{2})$.

3. **حل المعادلتين :** *(2 ن)*
   - $x^2 = 25 \\implies x = 5$ أو $x = -5$، إذن $S = \\{-5\\,;\\, 5\\}$.
   - $3x^2 = 21 \\implies x^2 = 7 \\implies x = \\sqrt{7}$ أو $x = -\\sqrt{7}$، إذن $S = \\{-\\sqrt{7}\\,;\\, \\sqrt{7}\\}$.`,
        },
        {
          points: '7',
          text: `**مبرهنة طاليس المباشرة والعكسية**

ليكن $EFG$ مثلثاً حيث : $EF = 8\\text{ cm}$ و $EG = 12\\text{ cm}$ و $FG = 10\\text{ cm}$.
نعتبر النقطة $M \\in [EF]$ حيث $EM = 6\\text{ cm}$، والمستقيم المار من $M$ والموازي لـ $(FG)$ يقطع $[EG]$ في $N$.

1. أنشئ شكلاً هندسياً مناسباً. *(1 ن)*

2. احسب المسافتين $EN$ و $MN$. *(3 ن)*

3. لتكن $K \\in [FG]$ بحيث $FK = 2{,}5\\text{ cm}$. بين أن $(MK) \\parallel (EG)$. *(3 ن)*`,
          correction: `1. **الشكل الهندسي :** *(1 ن)*
   - رسم المثلث $EFG$ وتحديد $M \\in [EF]$ و $N \\in [EG]$ مع توازي $(MN)$ و $(FG)$.

2. **حساب $EN$ و $MN$ :** *(3 ن)*
   - في المثلث $EFG$، لدينا $M \\in [EF]$ و $N \\in [EG]$ و $(MN) \\parallel (FG)$. حسب مبرهنة طاليس المباشرة :
   $$\\frac{EM}{EF} = \\frac{EN}{EG} = \\frac{MN}{FG}$$
   - أي $\\frac{6}{8} = \\frac{EN}{12} = \\frac{MN}{10}$، ومنه $EN = \\frac{6 \\times 12}{8} = 9\\text{ cm}$ و $MN = \\frac{6 \\times 10}{8} = 7{,}5\\text{ cm}$.

3. **إثبات توازي $(MK)$ و $(EG)$ :** *(3 ن)*
   - لدينا $FM = EF - EM = 8 - 6 = 2\\text{ cm}$.
   - نحسب النسبتين : $\\frac{FM}{FE} = \\frac{2}{8} = \\frac{1}{4}$ و $\\frac{FK}{FG} = \\frac{2{,}5}{10} = \\frac{1}{4}$.
   - بما أن $\\frac{FM}{FE} = \\frac{FK}{FG}$ والنقط $F, M, E$ مستقيمية وفي نفس ترتيب النقط $F, K, G$، فحسب **مبرهنة طاليس العكسية** فإن $(MK) \\parallel (EG)$.`,
        },
      ],
    },
  },
];

const CUSTOM_EXAMS_STORAGE_KEY = 'prof_maroc_custom_exams_v1';

export function getCustomExamPresets(): BuiltInExamPreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_EXAMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((p) => ({ ...p, isCustom: true })) : [];
  } catch {
    return [];
  }
}

export function saveCustomExamPreset(preset: BuiltInExamPreset): BuiltInExamPreset[] {
  const existing = getCustomExamPresets();
  const normalized: BuiltInExamPreset = { ...preset, isCustom: true };
  const idx = existing.findIndex((p) => p.id === normalized.id);
  const next = idx >= 0 ? existing.map((p, i) => (i === idx ? normalized : p)) : [normalized, ...existing];
  try {
    localStorage.setItem(CUSTOM_EXAMS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function deleteCustomExamPreset(id: string): BuiltInExamPreset[] {
  const next = getCustomExamPresets().filter((p) => p.id !== id);
  try {
    localStorage.setItem(CUSTOM_EXAMS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function findBuiltInExamMatch(
  level: string,
  subject: string,
  topics: string[],
  isInternational: boolean
): BuiltInExamPreset | null {
  const joined = topics.join(' ').toLowerCase();
  const allPresets = [...getCustomExamPresets(), ...BUILT_IN_EXAM_PRESETS];
  const candidates = allPresets.filter(
    (p) => p.level === level && p.subject === subject && p.isInternational === isInternational
  );
  if (candidates.length === 0) return null;
  const exactTopicHit = candidates.find((p) =>
    p.topics.some((t) => joined.includes(t.toLowerCase()))
  );
  return exactTopicHit || candidates[0];
}
