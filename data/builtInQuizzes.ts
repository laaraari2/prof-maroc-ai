import { QuizContent, QuizQuestion } from '../types';

export interface BuiltInQuizPreset {
  id: string;
  title: string;
  titleAr: string;
  subtitleAr: string;
  subtitleFr: string;
  badge: string;
  level: string;
  subject: string;
  isInternational: boolean;
  topics: string[];
  imageUrl?: string;
  questions: QuizQuestion[];
}

export const TC_ATOME_MOUVEMENT_QUESTIONS: QuizQuestion[] = [
  // ======================== LE MOUVEMENT (6 questions) ========================
  {
    question:
      "Un voyageur est assis dans un train en mouvement rectiligne par rapport au quai. Quelle affirmation est correcte ?",
    options: [
      "Le voyageur est en mouvement par rapport au train et au quai",
      "Le voyageur est immobile par rapport au train, mais en mouvement par rapport au quai",
      "Le voyageur est immobile par rapport à tous les référentiels",
      "La trajectoire du voyageur est indépendante du référentiel choisi",
    ],
    correctIndex: 1,
    explanation:
      "FR : L'état de mouvement ou de repos dépend toujours du référentiel choisi (relativité du mouvement). Le voyageur ne change pas de position par rapport au train (repos), mais change de position par rapport au quai (mouvement).\n\nAR : حالة الحركة أو السكون نسبية وتتعلق دائماً بالجسم المرجعي المختار؛ فالمسافر في حالة سكون بالنسبة للقطار لأنه لا يغير موضعه داخله، وفي حالة حركة بالنسبة للرصيف.",
  },
  {
    question:
      "Une voiture parcourt une distance $d = 108\\text{ km}$ pendant une durée $\\Delta t = 1\\text{ h } 30\\text{ min}$. Quelle est sa vitesse moyenne $v_m$ en $\\text{m/s}$ ?",
    options: [
      "$v_m = 72\\text{ m/s}$",
      "$v_m = 30\\text{ m/s}$",
      "$v_m = 20\\text{ m/s}$",
      "$v_m = 15\\text{ m/s}$",
    ],
    correctIndex: 2,
    explanation:
      "FR : On convertit $\\Delta t = 1{,}5\\text{ h}$. Donc $v_m = \\frac{d}{\\Delta t} = \\frac{108}{1{,}5} = 72\\text{ km/h}$. Pour passer en $\\text{m/s}$, on divise par $3{,}6$ : $v_m = \\frac{72}{3{,}6} = 20\\text{ m/s}$.\n\nAR : نحول المدة إلى الساعات $\\Delta t = 1{,}5\\text{ h}$، فتكون السرعة المتوسطة $v_m = \\frac{108}{1{,}5} = 72\\text{ km/h}$. وللتحويل إلى $\\text{m/s}$ نقسم على $3{,}6$ فنحصل على $20\\text{ m/s}$.",
  },
  {
    question:
      "Lors d'un enregistrement du mouvement d'un mobile autoporteur avec un intervalle de temps $\\tau = 40\\text{ ms}$, on mesure $M_1M_3 = 6{,}4\\text{ cm}$. Quelle est la vitesse instantanée $v_2$ au point $M_2$ ?",
    options: [
      "$v_2 = 0{,}8\\text{ m/s}$",
      "$v_2 = 1{,}6\\text{ m/s}$",
      "$v_2 = 0{,}4\\text{ m/s}$",
      "$v_2 = 3{,}2\\text{ m/s}$",
    ],
    correctIndex: 0,
    explanation:
      "FR : La vitesse instantanée en $M_2$ par la méthode d'encadrement vaut $v_2 = \\frac{M_1M_3}{2\\tau}$. Avec $M_1M_3 = 0{,}064\\text{ m}$ et $2\\tau = 80\\text{ ms} = 0{,}08\\text{ s}$, on obtient $v_2 = \\frac{0{,}064}{0{,}08} = 0{,}8\\text{ m/s}$.\n\nAR : تُحسب السرعة اللحظية في الموضع $M_2$ بطريقة التأطير بالعلاقة $v_2 = \\frac{M_1M_3}{2\\tau}$. بتحويل الوحدات ($0{,}064\\text{ m}$ و $2\\tau = 0{,}08\\text{ s}$) نجد $v_2 = 0{,}8\\text{ m/s}$.",
  },
  {
    question:
      "Sur l'enregistrement rectiligne d'un mobile (intervalles $\\tau$ égaux), les distances entre points successifs augmentent régulièrement au cours du temps. Quelle est la nature du mouvement ?",
    options: [
      "Mouvement rectiligne uniforme",
      "Mouvement rectiligne retardé",
      "Mouvement rectiligne accéléré",
      "Mouvement circulaire uniforme",
    ],
    correctIndex: 2,
    explanation:
      "FR : La trajectoire est une droite (mouvement rectiligne) et comme les distances parcourues pendant des durées égales $\\tau$ augmentent, la vitesse augmente : le mouvement est donc rectiligne accéléré.\n\nAR : المسار مستقيمي، وبما أن المسافات المقطوعة خلال نفس المدة الزمنية $\\tau$ تتزايد تدريجياً، فإن السرعة تتزايد، وبالتالي فالحركة مستقيمية متسارعة.",
  },
  {
    question:
      "Un mobile se déplace sur un axe $(O,\\vec{i})$ suivant l'équation horaire $x(t) = 5t - 4$ (avec $x$ en $\\text{m}$ et $t$ en $\\text{s}$). Quelle est sa vitesse et son abscisse à $t = 3\\text{ s}$ ?",
    options: [
      "$v = -4\\text{ m/s}$ et $x(3) = 15\\text{ m}$",
      "$v = 5\\text{ m/s}$ et $x(3) = 11\\text{ m}$",
      "$v = 5\\text{ m/s}$ et $x(3) = 19\\text{ m}$",
      "$v = 4\\text{ m/s}$ et $x(3) = 8\\text{ m}$",
    ],
    correctIndex: 1,
    explanation:
      "FR : L'équation horaire d'un mouvement rectiligne uniforme s'écrit $x(t) = v \\cdot t + x_0$. Par identification, $v = 5\\text{ m/s}$ et $x_0 = -4\\text{ m}$. À $t = 3\\text{ s}$ : $x(3) = 5 \\times 3 - 4 = 11\\text{ m}$.\n\nAR : المعادلة الزمنية للحركة المستقيمية المنتظمة هي $x(t) = v \\cdot t + x_0$. بالمطابقة نجد السرعة $v = 5\\text{ m/s}$ والأفصول البدئي $x_0 = -4\\text{ m}$. وعند $t = 3\\text{ s}$ نحسب $x(3) = 5 \\times 3 - 4 = 11\\text{ m}$.",
  },
  {
    question:
      "Lors d'un mouvement circulaire uniforme, que peut-on dire du vecteur vitesse $\\vec{v}$ ?",
    options: [
      "Le vecteur vitesse $\\vec{v}$ est constant en direction, en sens et en valeur",
      "La valeur $v$ de la vitesse est constante, mais la direction de $\\vec{v}$ varie constamment",
      "Le vecteur vitesse est toujours dirigé vers le centre du cercle",
      "La valeur de la vitesse varie linéairement avec le temps",
    ],
    correctIndex: 1,
    explanation:
      "FR : Dans un mouvement circulaire uniforme, la norme $v$ reste constante, mais le vecteur $\\vec{v}$ (toujours tangent à la trajectoire) change continuellement de direction : le vecteur $\\vec{v}$ n'est donc pas constant.\n\nAR : في الحركة الدائرية المنتظمة يبقى منظم السرعة $v$ ثابتاً، لكن متجهة السرعة $\\vec{v}$ المماسية للمسار تغير اتجاهها باستمرار، لذا فمتجهة السرعة غير ثابتة.",
  },

  // ======================== MODÈLE DE L'ATOME (6 questions) ========================
  {
    question:
      "Un atome d'aluminium a pour symbole conventionnel ${}^{27}_{13}\\text{Al}$. Quelle est la composition exacte de cet atome ?",
    options: [
      "13 protons, 27 neutrons et 13 électrons",
      "13 protons, 14 neutrons et 13 électrons",
      "14 protons, 13 neutrons et 14 électrons",
      "27 protons, 13 neutrons et 27 électrons",
    ],
    correctIndex: 1,
    explanation:
      "FR : Dans ${}^{A}_{Z}X$, $Z = 13$ indique 13 protons (et 13 électrons car l'atome est électriquement neutre). Le nombre de neutrons vaut $N = A - Z = 27 - 13 = 14$ neutrons.\n\nAR : في الرمز ${}^{A}_{Z}X$، العدد الذري $Z = 13$ يمثل عدد البروتونات ويساوي عدد الإلكترونات لأن الذرة متعادلة كهربائياً، بينما عدد النوترونات هو $N = A - Z = 27 - 13 = 14$ نوتروناً.",
  },
  {
    question:
      "Quelle est la charge électrique totale du noyau de l'atome d'oxygène ${}^{16}_{8}\\text{O}$ sachant que $e = 1{,}6 \\times 10^{-19}\\text{ C}$ ?",
    options: [
      "$Q_{\\text{noyau}} = 0\\text{ C}$",
      "$Q_{\\text{noyau}} = -1{,}28 \\times 10^{-18}\\text{ C}$",
      "$Q_{\\text{noyau}} = +1{,}28 \\times 10^{-18}\\text{ C}$",
      "$Q_{\\text{noyau}} = +2{,}56 \\times 10^{-18}\\text{ C}$",
    ],
    correctIndex: 2,
    explanation:
      "FR : Les neutrons étant neutres, la charge du noyau provient uniquement des $Z = 8$ protons : $Q_{\\text{noyau}} = +Z \\cdot e = +8 \\times 1{,}6 \\times 10^{-19} = +1{,}28 \\times 10^{-18}\\text{ C}$.\n\nAR : النوترونات متعادلة كهربائياً، لذا فإن شحنة النواة تأتي من البروتونات فقط ($Z = 8$) وتساوي $Q_{\\text{noyau}} = +Z \\cdot e = +8 \\times 1{,}6 \\times 10^{-19} = +1{,}28 \\times 10^{-18}\\text{ C}$.",
  },
  {
    question:
      "Le rayon d'un atome est de l'ordre de $10^{-10}\\text{ m}$ et celui de son noyau est de l'ordre de $10^{-15}\\text{ m}$. Que traduit ce rapport ?",
    options: [
      "Le noyau occupe presque tout le volume de l'atome",
      "L'atome a une structure lacunaire : il est essentiellement constitué de vide",
      "Les électrons sont plus lourds que les nucléons",
      "Le noyau et l'atome ont le même ordre de grandeur",
    ],
    correctIndex: 1,
    explanation:
      "FR : Le rayon de l'atome est environ $10^5$ fois plus grand que celui du noyau ($\\frac{10^{-10}}{10^{-15}} = 100\\,000$). L'espace entre le noyau et les électrons étant vide, on dit que la matière a une structure lacunaire.\n\nAR : شعاع الذرة أكبر بحوالي $10^5$ مرة من شعاع النواة، مما يعني أن الفراغ يشكل معظم حجم الذرة، وهذا ما يُسمى بالبنية الفراغية (المخلخلة) للمادة.",
  },
  {
    question:
      "Pourquoi considère-t-on que toute la masse d'un atome est pratiquement concentrée dans son noyau ?",
    options: [
      "Parce que la masse d'un électron est environ $1836$ fois plus petite que celle d'un nucléon",
      "Parce que les électrons n'ont aucune masse ($m_e = 0$)",
      "Parce qu'il y a beaucoup plus de protons que d'électrons dans un atome",
      "Parce que le volume du noyau est le plus grand",
    ],
    correctIndex: 0,
    explanation:
      "FR : Un proton ou un neutron a une masse $m_p \\approx 1{,}67 \\times 10^{-27}\\text{ kg}$, alors que $m_e \\approx 9{,}1 \\times 10^{-31}\\text{ kg}$ ($m_p \\approx 1836 \\cdot m_e$). La masse des électrons est donc négligeable et $m_{\\text{atome}} \\approx A \\cdot m_p$.\n\nAR : كتلة النوّية (البروتون أو النوترون) أكبر بحوالي $1836$ مرة من كتلة الإلكترون، لذلك تُهمل كتلة الإلكترونات وتتركز كتلة الذرة عملياً في نواتها ($m_{\\text{atome}} \\approx A \\cdot m_p$).",
  },
  {
    question:
      "Quelle est la structure électronique de l'atome de chlore ${}_{17}\\text{Cl}$ dans son état fondamental ?",
    options: [
      "$(K)^2 (L)^8 (M)^7$",
      "$(K)^2 (L)^7 (M)^8$",
      "$(K)^8 (L)^8 (M)^1$",
      "$(K)^2 (L)^9 (M)^6$",
    ],
    correctIndex: 0,
    explanation:
      "FR : L'atome de chlore possède $Z = 17$ électrons. La couche $K$ ($n=1$) contient au maximum $2$ électrons, la couche $L$ ($n=2$) au maximum $8$ électrons, et les $17 - (2+8) = 7$ électrons restants occupent la couche externe $M$ : $(K)^2(L)^8(M)^7$.\n\nAR : تحتوي ذرة الكلور على $Z=17$ إلكتروناً تتوزع على الطبقات الإلكترونية: تتشبع الطبقة $K$ بإلكترونين ($2$)، والطبقة $L$ بـ $8$ إلكترونات، وتوضع الإلكترونات السبعة المتبقية في الطبقة الخارجية $M$ فنكتب $(K)^2(L)^8(M)^7$.",
  },
  {
    question:
      "L'atome de magnésium ${}^{24}_{12}\\text{Mg}$ perd $2$ électrons pour former l'ion $\\text{Mg}^{2+}$. Combien de protons et d'électrons contient l'ion $\\text{Mg}^{2+}$ ?",
    options: [
      "10 protons et 12 électrons",
      "12 protons et 14 électrons",
      "12 protons et 10 électrons",
      "10 protons et 10 électrons",
    ],
    correctIndex: 2,
    explanation:
      "FR : Lors de la formation d'un ion monoatomique, le noyau reste inchangé : l'ion $\\text{Mg}^{2+}$ garde toujours $Z = 12$ protons. Ayant perdu $2$ électrons, il ne possède plus que $12 - 2 = 10$ électrons.\n\nAR : عند تحول الذرة إلى أيون أحادي الذرة، لا تتغير النواة أبداً فيبقى عدد البروتونات $Z = 12$ ثابتاً. وبما أن الذرة فقدت إلكترونين لتصبح $\\text{Mg}^{2+}$، فإن عدد إلكتروناتها يصبح $12 - 2 = 10$ إلكترونات.",
  },
];

export const TC_SVT_LE_SOL_QUESTIONS: QuizQuestion[] = [
  // ======================== 1. LECTURE GLOBALE DU SCHÉMA ========================
  {
    question:
      "🔎 [Lecture du schéma] Dans le schéma bilan « Le sol », une flèche part de « sol » vers « Êtres vivants » (rouge) et une autre repart de « Êtres vivants » vers « sol » (verte). Que signifie cette double flèche ?",
    options: [
      "Que le sol dépend uniquement de l'homme et n'influence pas les plantes",
      "Qu'il existe une interaction réciproque : le sol influence les êtres vivants et les êtres vivants transforment le sol",
      "Que l'effet chimique est toujours positif alors que l'effet physique est toujours négatif",
      "Que les racines et les vers sont responsables du lessivage du sol",
    ],
    correctIndex: 1,
    explanation:
      "FR : Les flèches rouges traduisent l'action du sol sur les êtres vivants (effets physique et chimique) et les flèches vertes traduisent l'action des êtres vivants sur le sol (fertilité ou lessivage). Il s'agit donc d'une **interaction à double sens**.\n\nAR : الأسهم الحمراء تمثل **تأثير التربة على الكائنات الحية** (فيزيائياً وكيميائياً)، والأسهم الخضراء تمثل **تأثير الكائنات الحية على التربة** (الخصوبة أو الغسل). وهذا يعني أن بينهما **تفاعلاً متبادلاً في الاتجاهين**.",
  },

  // ======================== 2–8. EFFET PHYSIQUE DU SOL ========================
  {
    question:
      "🧩 [Structure du schéma] D'après la branche rouge « effet physique », quels sont les 3 grands facteurs physiques par lesquels le sol agit sur les êtres vivants ?",
    options: [
      "La capacité de rétention de l'eau, la structure et la texture",
      "Le pH, les ions $\\text{Ca}^{2+}$ et les ions $\\text{K}^+$",
      "L'aération, la circulation de l'eau et le complexe argilo-humique",
      "Le labour, l'irrigation et la fixation des dunes",
    ],
    correctIndex: 0,
    explanation:
      "FR : Sur le schéma, la case « effet physique » se divise exactement en 3 branches : **capacité de rétention de l'eau**, **structure** et **texture**.\n\nAR : في الخطاطة، تتفرع خانة «التأثير الفيزيائي» إلى ثلاث شعب أساسية فقط: **القدرة على الاحتفاظ بالماء**، **البنية** (Structure)، و**القوام** (Texture).",
  },
  {
    question:
      "💧 [Cas pratique — Eau du sol] Une plante fane alors que l'analyse du sol montre qu'il contient encore un peu d'« eau hygroscopique ». Comment expliques-tu ce phénomène ?",
    options: [
      "L'eau hygroscopique s'écoule trop vite vers les nappes souterraines",
      "L'eau hygroscopique est empoisonnée par les ions $\\text{K}^+$",
      "L'eau hygroscopique est retenue trop fortement autour des grains du sol : les racines ne peuvent pas l'absorber",
      "Les racines ne peuvent absorber que l'eau gravitaire",
    ],
    correctIndex: 2,
    explanation:
      "FR : L'eau hygroscopique forme une très fine pellicule fortement adsorbée à la surface des particules du sol : la force de succion des racines est insuffisante pour la capter. La plante a besoin d'**eau capillaire** pour s'hydrater.\n\nAR : الماء الارتباطي (الهيغروسكوبي) يكون ملتصقاً بشدة بحبيبات التربة على شكل غشاء رقيق جداً، فلا تستطيع الجذور امتصاصه. لذلك قد تذبل النبتة رغم وجوده، لأنها تعتمد أساساً على **الماء الشعري** (Eau capillaire).",
  },
  {
    question:
      "⚠️ [Piège d'examen — Types d'eau] Après une forte pluie sur un sol très sableux (gros grains), la quasi-totalité de l'eau disparaît en profondeur en quelques minutes. De quelle eau s'agit-il et quelle est la conséquence pour la plante ?",
    options: [
      "Eau capillaire → la plante risque l'asphyxie",
      "Eau hygroscopique → le sol devient trop calcaire",
      "Eau gravitaire → elle n'est pas retenue, le sol sèche vite et la plante manque d'eau",
      "Complexe argilo-humique → la fertilité augmente fortement",
    ],
    correctIndex: 2,
    explanation:
      "FR : Entre les gros grains de sable, les pores sont larges : l'eau s'infiltre rapidement sous l'effet de la pesanteur (**eau gravitaire**). Non retenue par le sol, elle échappe aux racines.\n\nAR : بين حبيبات الرمل الكبيرة تكون المسام واسعة، فيتسرب الماء بسرعة إلى العمق بفعل الجاذبية (**الماء الانجذابي**). ونظراً لأن التربة لا تحتفظ به، تعاني النباتات بسرعة من نقص الماء.",
  },
  {
    question:
      "🔬 [Comparaison — Texture] On compare deux sols : le sol A est riche en particules fines (argile) et le sol B est riche en grosses particules (sable). Quel paramètre du schéma change directement entre A et B, et quel effet cela a-t-il ?",
    options: [
      "Le pH change : le sol B est forcément calcaire",
      "La texture (taille des particules) change : le sol A retient mieux l'eau que le sol B",
      "L'action de l'homme change : le sol A provient du surpâturage",
      "La structure grumeleuse disparaît uniquement dans le sol B",
    ],
    correctIndex: 1,
    explanation:
      "FR : La **texture** est définie sur le schéma par la **taille des particules**. Des particules fines (argile) forment des pores minuscules qui retiennent beaucoup mieux l'eau capillaire que des particules grossières (sable).\n\nAR : يُعرَّف **القوام** (Texture) في الخطاطة بـ **قد الحبيبات**. كلما كانت الحبيبات دقيقة (مثل الطين) احتفظت التربة بالماء الشعري بشكل أفضل مقارنة بالحبيبات الخشنة (مثل الرمل).",
  },
  {
    question:
      "🚜 [Cas pratique — Structure] Après le passage répété d'engins agricoles lourds sur un sol argileux humide, la terre devient très dure, sans pores, et l'eau stagne en surface. Quelle structure du schéma reconnais-tu ?",
    options: [
      "Structure compacte : peu d'aération et mauvaise circulation de l'eau, défavorable aux racines",
      "Structure grumeleuse : idéale pour le développement des racines",
      "Structure particulaire : éléments totalement libres comme du sable sec",
      "Sol siliceux : uniquement dû au manque d'ions $\\text{Ca}^{2+}$",
    ],
    correctIndex: 0,
    explanation:
      "FR : Une **structure compacte** correspond à des particules tassées sans espaces vides. L'air et l'eau y circulent très mal, ce qui asphyxie les racines et freine la vie du sol.\n\nAR : **البنية المتراصة** (Compacte) تعني تلاصق الحبيبات وغياب المسام، مما يعرقل التهوية ودوران الماء، ويؤدي إلى اختناق الجذور وتراجع نمو الكائنات الحية.",
  },
  {
    question:
      "⚖️ [Comparaison — Structures] Pourquoi la structure « grumeleuse » est-elle considérée comme la meilleure des trois structures (compacte, particulaire, grumeleuse) pour les êtres vivants ?",
    options: [
      "Parce qu'elle empêche totalement l'eau de pénétrer dans le sol",
      "Parce qu'elle est formée de grains de sable totalement séparés",
      "Parce qu'elle ne contient aucun micro-organisme ni ver de terre",
      "Parce que ses agrégats poreux assurent à la fois une bonne aération et une bonne rétention de l'eau capillaire",
    ],
    correctIndex: 3,
    explanation:
      "FR : Contrairement à la structure compacte (asphyxiante) et à la structure particulaire (trop filtrante), la **structure grumeleuse** associe des agrégats aérés qui retiennent l'eau capillaire et les sels minéraux tout en laissant circuler l'air.\n\nAR : على عكس البنية المتراصة (قليلة التهوية) والحبيبية (سريعة التسرب وضعيفة الاحتفاظ بالماء)، توفر **البنية الكبيبية/المجتمعة** (Grumeleuse) توازناً مثالياً بين التهوية والاحتفاظ بالماء الشعري والأملاح المعدنية.",
  },
  {
    question:
      "🎯 [Piège d'examen — Texture vs Structure] Un élève confond « texture » et « structure ». Quelle phrase lui permet de ne plus jamais les confondre ?",
    options: [
      "La texture est la taille des particules minérales ; la structure est la manière dont ces particules sont assemblées (compacte, particulaire ou grumeleuse)",
      "La texture dépend du pH ; la structure dépend des ions $\\text{Ca}^{2+}$",
      "La structure ne concerne que l'eau ; la texture ne concerne que les vers de terre",
      "Texture et structure sont deux synonymes exacts",
    ],
    correctIndex: 0,
    explanation:
      "FR : C'est le piège le plus courant en contrôle : **texture = taille des particules** (sable, limon, argile), tandis que **structure = mode d'assemblage** de ces particules (compacte, particulaire, grumeleuse).\n\nAR : هذا من أكثر الأخطاء شيوعاً في الفروض: **القوام (Texture)** = حجم الحبيبات (رمل، طمي، طين)، أما **البنية (Structure)** = طريقة تجمع وترتيب هذه الحبيبات (متراصة، حبيبية، كبيبية).",
  },

  // ======================== 9–11. EFFET CHIMIQUE DU SOL ========================
  {
    question:
      "🧪 [Lecture du schéma — Effet chimique] Quel ensemble regroupe exactement les éléments de la branche « effet chimique » du sol sur les êtres vivants ?",
    options: [
      "Eau gravitaire, eau capillaire et eau hygroscopique",
      "Aération, circulation de l'eau et formation du complexe argilo-humique",
      "Le pH, les ions $\\text{Ca}^{2+}$, $\\text{K}^+$ (etc.), sol calcaire et sol siliceux",
      "Texture, structure et déforestation",
    ],
    correctIndex: 2,
    explanation:
      "FR : Sur la branche « effet chimique », le schéma rassemble l'acidité du sol (**pH**), les éléments minéraux dissous (**$\\text{Ca}^{2+}$**, **$\\text{K}^+$**, ...) et la nature chimique du sol (**sol calcaire** / **sol siliceux**).\n\nAR : تضم شعبة «التأثير الكيميائي» في الخطاطة: درجة الحمضية (**pH**)، الأيونات المعدنية (**$\\text{Ca}^{2+}$**، **$\\text{K}^+$**...)، وطبيعة التربة (**تربة كلسية** / **تربة سيليسية**).",
  },
  {
    question:
      "🌿 [Cas pratique — Calcaire vs Siliceux] Une plante « calcifuge » (qui ne supporte pas le calcium et préfère un sol acide) pousse très bien dans une forêt mais meurt dans une autre région. D'après le schéma, quel type de sol correspond à cette forêt ?",
    options: [
      "Un sol calcaire, car il est très riche en ions $\\text{Ca}^{2+}$",
      "Un sol siliceux, car il est pauvre en calcium et généralement acide (faible pH)",
      "Un sol compact, car il est toujours riche en eau gravitaire",
      "Un sol lessivé par le surpâturage",
    ],
    correctIndex: 1,
    explanation:
      "FR : L'effet chimique du sol sélectionne les végétaux : un **sol siliceux** est pauvre en $\\text{Ca}^{2+}$ et souvent acide ($\\text{pH} < 7$), ce qui convient aux plantes calcifuges. À l'inverse, un **sol calcaire** est riche en calcium ($\\text{pH}$ basique ou neutre).\n\nAR : يؤثر التركيب الكيميائي للتربة على توزيع النباتات؛ فـ **التربة السيليسية** فقيرة من الكالسيوم ($\\text{Ca}^{2+}$) وغالباً حمضية، لذا تناسب النباتات النفورة للكلس، عكس **التربة الكلسية** الغنية بالكالسيوم.",
  },
  {
    question:
      "🧠 [Piège d'examen — Tri] Un professeur te donne 4 critères : (1) $\\text{pH}$, (2) taille des particules, (3) ions $\\text{K}^+$, (4) eau capillaire. Lesquels relèvent de l'effet chimique ?",
    options: [
      "(2) et (4)",
      "(1) et (2)",
      "(3) et (4)",
      "(1) et (3)",
    ],
    correctIndex: 3,
    explanation:
      "FR : **(1) Le pH** et **(3) les ions $\\text{K}^+$** appartiennent à l'**effet chimique**. **(2) La taille des particules (texture)** et **(4) l'eau capillaire (rétention d'eau)** appartiennent à l'**effet physique**.\n\nAR : **(1) الـ pH** و**(3) أيونات $\\text{K}^+$** تنتمي إلى **التأثير الكيميائي**، بينما **(2) قد الحبيبات (القوام)** و**(4) الماء الشعري (الاحتفاظ بالماء)** تنتمي إلى **التأثير الفيزيائي**.",
  },

  // ======================== 12–15. ACTION DES ÊTRES VIVANTS SUR LE SOL ========================
  {
    question:
      "🪱 [Action physique des êtres vivants] En creusant des galeries et en fragmentant la terre, les vers de terre et les racines des plantes réalisent quelle action du schéma ?",
    options: [
      "Action physique → aération et circulation de l'eau → fertilité du sol",
      "Action chimique → lessivage du sol",
      "Action négative → déforestation du sol",
      "Effet chimique → transformation en sol calcaire",
    ],
    correctIndex: 0,
    explanation:
      "FR : Les **racines**, les **vers** et les **micro-organismes** exercent une **action physique** en améliorant l'**aération** et la **circulation de l'eau**, ce qui rend le sol plus **fertile**.\n\nAR : تمارس **الجذور والديدان والمتعضيات المجهرية** **تأثيراً فيزيائياً** عبر تحسين **التهوية** و**دوران الماء** داخل التربة، مما يؤدي مباشرة إلى الرفع من **خصوبتها**.",
  },
  {
    question:
      "🌱 [Cas pratique — Disparition des vers] Si l'usage abusif de pesticides détruit tous les vers de terre et les micro-organismes d'un champ, quelle double conséquence déduis-tu du schéma ?",
    options: [
      "Augmentation de l'aération et diminution du lessivage",
      "Baisse de l'aération/circulation de l'eau et ralentissement de la formation du complexe argilo-humique → perte de fertilité",
      "Augmentation de la teneur en $\\text{Ca}^{2+}$ et en eau capillaire",
      "Transformation immédiate du sol siliceux en sol grumeleux",
    ],
    correctIndex: 1,
    explanation:
      "FR : Sur la branche verte des êtres vivants (vers, racines, micro-organismes), si on supprime ces acteurs, on perd à la fois l'**action physique** (aération, circulation de l'eau) et l'**action chimique** (complexe argilo-humique). Résultat : chute de la **fertilité** du sol.\n\nAR : عند غياب الديدان والمتعضيات المجهرية، تفقد التربة كلاً من **التأثير الفيزيائي** (التهوية ودوران الماء) و**التأثير الكيميائي** (تكوين المركب الطيني-الذبالي)، مما يؤدي حتماً إلى **تراجع خصوبة التربة**.",
  },
  {
    question:
      "⚗️ [Action chimique des êtres vivants] Quel est le rôle clé du « complexe argilo-humique » formé grâce à l'action chimique des êtres vivants sur le sol ?",
    options: [
      "Il empêche les racines de pénétrer dans le sol",
      "Il accélère le lessivage des minéraux vers la profondeur",
      "Il associe argile et humus pour retenir l'eau et les ions minéraux ($\\text{Ca}^{2+}$, $\\text{K}^+$), augmentant la fertilité",
      "Il remplace l'action du labour et de l'irrigation",
    ],
    correctIndex: 2,
    explanation:
      "FR : Les micro-organismes et les vers décomposent la matière organique en humus, qui se lie à l'argile pour créer le **complexe argilo-humique**. Comme un « aimant », il retient l'eau et les ions nutritifs ($\\text{Ca}^{2+}$, $\\text{K}^+$) et empêche leur lessivage → **fertilité**.\n\nAR : تحلل المتعضيات المجهرية والديدان المادة العضوية إلى ذبال يرتبط بالطين مكوناً **المركب الطيني-الذبالي**، الذي يعمل كمخزن يحتفظ بالماء والأيونات المعدنية ($\\text{Ca}^{2+}$، $\\text{K}^+$) ويحميها من الغسل مما يرفع **الخصوبة**.",
  },
  {
    question:
      "🧭 [Piège de lecture — Trajet de la flèche] Selon le schéma, la flèche qui part de « formation du complexe argilo-humique » arrive directement vers quelle case ?",
    options: [
      "Lessivage",
      "Fertilité",
      "Surpâturage",
      "Eau gravitaire",
    ],
    correctIndex: 1,
    explanation:
      "FR : Dans le schéma, l'action physique (aération, circulation de l'eau) et l'action chimique (complexe argilo-humique) convergent toutes deux vers la case **« fertilité »**, qui retourne vers le **« sol »**.\n\nAR : في الخطاطة، يتجه كل من التأثير الفيزيائي (التهوية، دوران الماء) والتأثير الكيميائي (تكوين المركب الطيني-الذبالي) مباشرة نحو خانة **«الخصوبة» (Fertilité)** ثم نحو **التربة**.",
  },

  // ======================== 16–18. ACTION DE L'HOMME & SYNTHÈSE ========================
  {
    question:
      "👨‍🌾 [Cas pratique — Actions positives (+)] Un agriculteur souhaite protéger et enrichir une terre agricole menacée par le vent et la sécheresse. Quel programme rassemble UNIQUEMENT les 4 actions positives (+) de l'homme figurant sur le schéma ?",
    options: [
      "Le labour (+), l'irrigation (+), la fixation des dunes (+) et la plantation des plantes (+)",
      "Le labour (+), le surpâturage (−), l'irrigation (+) et la plantation des plantes (+)",
      "La déforestation (−), la fixation des dunes (+), l'irrigation (+) et le labour (+)",
      "Le surpâturage (−), la déforestation (−), le lessivage et l'irrigation (+)",
    ],
    correctIndex: 0,
    explanation:
      "FR : Les 4 actions marquées **(+)** dans le schéma mènent toutes à la **fertilité** : **le labour** (aère le sol), **l'irrigation** (apporte l'eau), **la fixation des dunes** (stoppe l'ensablement) et **la plantation des plantes** (protège et enrichit le sol).\n\nAR : التدخلات الأربعة الموجودة بعلامة **(+)** في الخطاطة تقود كلها نحو **الخصوبة**: **الحرث** (يهوي التربة)، **السقي** (يوفر الماء)، **تثبيت الكثبان الرملية** (يمنع زحف الرمال)، و**غرس النباتات** (يحمي التربة ويثريها).",
  },
  {
    question:
      "🌧️ [Cause → Effet : Actions négatives (−)] Dans une région montagneuse, on coupe la forêt (déforestation −) et on y laisse trop de bétail (surpâturage −). Quel enchaînement exact du schéma va se produire lors des fortes pluies ?",
    options: [
      "Disparition du couvert végétal → augmentation du complexe argilo-humique → fertilité",
      "Disparition du couvert végétal → formation d'un sol calcaire → eau hygroscopique",
      "Disparition du couvert végétal → le sol n'est plus retenu → **lessivage** des minéraux et dégradation du sol",
      "Disparition du couvert végétal → fixation naturelle des dunes → aération",
    ],
    correctIndex: 2,
    explanation:
      "FR : Le **surpâturage (−)** et la **déforestation (−)** détruisent les racines et le couvert végétal protecteur. Sans cette barrière, l'eau de pluie entraîne les particules fines et les sels minéraux : c'est le **lessivage**, qui appauvrit le sol.\n\nAR : يؤدي **الرعي الجائر (−)** و**اجتثاث الغابات (−)** إلى إزالة الغطاء النباتي وجذوره الواقية، فتصبح التربة عارية أمام الأمطار والرياح مما يسبب **غسل التربة (Lessivage)** وجرف عناصرها المعدنية وإفقارها.",
  },
  {
    question:
      "🔄 [Synthèse — Boucle complète du schéma] Si le lessivage (flèche verte négative) appauvrit fortement un sol en ions $\\text{Ca}^{2+}$, $\\text{K}^+$ et en particules fines, quel sera l'effet en retour sur les êtres vivants (flèche rouge) ?",
    options: [
      "Aucun effet : la flèche rouge est indépendante de la flèche verte",
      "Les effets physiques et chimiques se dégradent (baisse de rétention d'eau et de minéraux), ce qui limite la croissance des plantes et la biodiversité du sol",
      "La structure devient automatiquement grumeleuse et très fertile",
      "L'eau capillaire augmente à l'infini pour compenser la perte d'ions",
    ],
    correctIndex: 1,
    explanation:
      "FR : C'est la grande leçon du schéma : **tout est lié en boucle**. Le lessivage (action négative sur le sol) réduit la richesse en $\\text{Ca}^{2+}$, $\\text{K}^+$ et la capacité de rétention d'eau. En retour (flèche rouge), le sol offre des conditions physiques et chimiques défavorables aux plantes et à la faune du sol.\n\nAR : هذه هي الخلاصة الأهم في الخطاطة: **العلاقة دائرية ومترابطة**. عندما يضعف **الغسل** (السهم الأخضر السلبي) مخزون التربة من $\\text{Ca}^{2+}$ و$\\text{K}^+$ ويقلل قدرتها على الاحتفاظ بالماء، يعود ذلك سلباً (السهم الأحمر) على النباتات والكائنات الحية في التربة فيتراجع نموها.",
  },
];

export const TC_ARABIC_KHABAR_TASHBIH_HIJAJI_QUESTIONS: QuizQuestion[] = [
  // ======================== 1–6. الخبر وخروجه عن مقتضى الظاهر ========================
  {
    question:
      "🔎 [تحديد المفهوم] أيُّ جملة من الجمل التالية تُعدّ **خبراً** لا إنشاءً حسب الضابط البلاغي؟",
    options: [
      "لا تؤجّل عمل اليوم إلى الغد.",
      "هل راجعتَ دروس علوم اللغة؟",
      "ما أجملَ الصدقَ في المعاملة!",
      "العلمُ أساسُ تقدُّمِ الأمم.",
    ],
    correctIndex: 3,
    explanation:
      "**الخبر** هو الكلام الذي يحتمل الصدق والكذب لذاته (بصرف النظر عن قائله). الجملة «العلمُ أساسُ تقدُّمِ الأمم» تقرّر حقيقة قابلة للتصديق أو التكذيب، أمّا النهي والاستفهام والتعجب فكلّها أساليب **إنشائية** لا توصف بالصدق أو الكذب.",
  },
  {
    question:
      "🧩 [أضرب الخبر] حدِّد ضرب الخبر في قوله: «واللهِ إنَّ التلميذَ المجتهدَ لناجحٌ»:",
    options: [
      "خبر ابتدائي (خالٍ من المؤكدات)",
      "خبر طلبي (بمؤكد واحد)",
      "خبر إنكاري (مؤكَّد بأكثر من مؤكد)",
      "أسلوب إنشائي طلبي",
    ],
    correctIndex: 2,
    explanation:
      "الجملة تتضمن **ثلاثة مؤكدات**: القسم (**واللهِ**)، والحرف الناسخ (**إنَّ**)، واللام المزحلقة (**لَـناجحٌ**). وحسب أضرب الخبر في البلاغة، يُسمّى الخبر الذي يُلقى بأكثر من مؤكد **خبراً إنكارياً**.",
  },
  {
    question:
      "⚡ [خروج الخبر عن مقتضى الظاهر] قال أستاذ لتلاميذه غير المتوقعين لموعد الفرض (خالي الذهن): «إنَّ الامتحانَ قريبٌ». ما نوع الخروج عن مقتضى الظاهر هنا؟",
    options: [
      "تنزيل المنكِر منزلة غير المنكِر",
      "تنزيل خالي الذهن منزلة السائل المتردّد",
      "تنزيل غير المنكِر منزلة المنكِر",
      "استخدام الخبر الابتدائي على مقتضى الظاهر",
    ],
    correctIndex: 1,
    explanation:
      "كان مقتضى الظاهر أن يُخاطَب خالي الذهن بدون مؤكد («الامتحانُ قريبٌ»). لكن المتكلم أدخل مؤكداً واحداً (**إنَّ**) إشارةً إلى أهمية الخبر وتشوُّق المخاطب إليه، وهذا يُسمّى **تنزيل خالي الذهن منزلة السائل المتردّد**.",
  },
  {
    question:
      "🎯 [فخ الفروض] يرى شخصٌ زميلَه يعترف بوجوب الصلاة ولكنه يتكاسل عنها، فيقول له: «واللهِ إنَّ الصلاةَ لَعمادُ الدِّين». لماذا أخرج المتكلم الخبر عن مقتضى الظاهر؟",
    options: [
      "لأنه خاطب خالي الذهن بأسلوب ابتدائي",
      "لأنه نزّل المنكِر منزلة غير المنكِر فحذف المؤكدات",
      "لأنه نزّل غير المنكِر منزلة المنكِر لظهور أمارات الإنكار (التكاسل)",
      "لأنه أراد الاستفهام والتعجب من حال صديقه",
    ],
    correctIndex: 2,
    explanation:
      "الصديق لا ينكر الحكم بلسانه، غير أن تكاسله يشكّل **أمارة من أمارات الإنكار**، لذلك عامله المتكلم معاملة المنكِر فجاء بأكثر من مؤكد (القسم + **إنَّ** + اللام)، وهو ما يُسمّى **تنزيل غير المنكِر منزلة المنكِر**.",
  },
  {
    question:
      "⚖️ [مقارنة وتحليل] خاطَب شخصٌ مُنكِراً لحقيقة واضحة لا تقبل الجدل بقوله: «الصِّدقُ طريقُ النَّجاةِ» (بدون أي مؤكد). ما نوع هذا الخروج البلاغي؟",
    options: [
      "تنزيل المنكِر منزلة غير المنكِر لوضوح الدلائل الساطعة",
      "تنزيل خالي الذهن منزلة المنكِر",
      "تنزيل السائل المتردد منزلة خالي الذهن",
      "خبر إنكاري موجَّه للمتردد",
    ],
    correctIndex: 0,
    explanation:
      "الأصل أن يُخاطَب المنكِر بمؤكدين أو أكثر، لكن المتكلم تجاهل إنكاره وجاء بالخبر **ابتدائياً خالياً من المؤكدات**، وكأن الحقيقة ساطعة لا تستدعي التوكيد؛ وهذا هو **تنزيل المنكِر منزلة غير المنكِر**.",
  },
  {
    question:
      "💡 [أغراض الخبر] قولك لصديقك الذي سلّمك بحثه قبل قليل: «لقد أعددتَ بحثاً ممتازاً». ما الغرض الأصلي من هذا الخبر؟",
    options: [
      "فائدة الخبر (إعلامه بحكم يجهله)",
      "لازم الفائدة (إعلامه أن المتكلم عالمٌ بالحكم)",
      "خروج الخبر إلى التهديد والوعيد",
      "إخراج المنكِر عن إنكاره",
    ],
    correctIndex: 1,
    explanation:
      "صديقك يعلم أصلاً أنه أنجز البحث، لذا فأنت لا تُفيده حكماً يجهله، بل تُخبره **بأنك عالمٌ بما قام به**. وهذا هو **لازم الفائدة**. أمّا **فائدة الخبر** فهي إفادة المخاطَب حكماً جديداً يجهله (مثل: «يُجرى الفرض غداً»).",
  },

  // ======================== 7–12. التشبيه ========================
  {
    question:
      "🧩 [أركان التشبيه] في قولنا: «الكتابُ كالمعلِّمِ في الإرشادِ»، ما الترتيب الصحيح للأركان الأربعة؟",
    options: [
      "المشبه: المعلّم | المشبه به: الكتاب | الأداة: في | وجه الشبه: الإرشاد",
      "المشبه: الكتاب | المشبه به: المعلِّم | الأداة: الكاف | وجه الشبه: الإرشاد",
      "المشبه: الإرشاد | المشبه به: الكتاب | الأداة: الكاف | وجه الشبه: المعلِّم",
      "المشبه: الكتاب | المشبه به: الإرشاد | الأداة: الكاف | وجه الشبه: المعلِّم",
    ],
    correctIndex: 1,
    explanation:
      "**المشبه** هو الشيء المراد وصفه (**الكتاب**)، و**المشبه به** هو الأقوى في الصفة (**المعلِّم**)، و**الأداة** هي الرابط (**الكاف**)، و**وجه الشبه** هو الصفة المشتركة بينهما (**الإرشاد**).",
  },
  {
    question:
      "🔬 [تصنيف التشبيه] ما نوع التشبيه في قولنا: «أخلاقُه نسيمٌ رقيقٌ في اللُّطفِ»؟",
    options: [
      "مرسل مفصل (ذُكرت فيه الأداة ووجه الشبه)",
      "مؤكد مجمل (حُذفت منه الأداة ووجه الشبه)",
      "مؤكد مفصل (حُذفت منه الأداة وذُكر وجه الشبه)",
      "مرسل مجمل (ذُكرت فيه الأداة وحُذف وجه الشبه)",
    ],
    correctIndex: 2,
    explanation:
      "التشبيه **مؤكد** لأن الأداة (**الكاف / كأن / مثل**) محذوفة مما يقوّي العلاقة بين الطرفين، وهو **مفصل** لأن وجه الشبه (**في اللُّطف**) مذكور صراحةً. لو ذُكرت الأداة لصار مرسلاً، ولو حُذف وجه الشبه لصار مجملاً.",
  },
  {
    question:
      "✨ [التشبيه البليغ] أيُّ عبارة من العبارات الآتية تمثّل **تشبيهاً بليغاً**؟",
    options: [
      "الوقتُ كالسَّيفِ إن لم تقطعه قطعك.",
      "الشُّجاعُ مثلُ الأسدِ في الإقدام.",
      "الأمُّ مدرسةٌ إذا أعددتَها أعددتَ شعباً طيِّبَ الأعراق.",
      "العلمُ نورٌ يهدي الحائرين في دروب الحياة.",
    ],
    correctIndex: 2,
    explanation:
      "**التشبيه البليغ** هو ما حُذفت منه **الأداة** و**وجه الشبه** معاً، فبقي المشبه والمشبه به فقط كما في «**الأمُّ مدرسةٌ**»؛ وسمّي بليغاً لأنه يدّعي التماثل التام بين الطرفين. أمّا «العلمُ نورٌ يهدي الحائرين» ففيه ما يشير إلى وجه الشبه (الهداية).",
  },
  {
    question:
      "🎨 [التشبيه التمثيلي] في قوله تعالى: ﴿مَثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ﴾، لماذا يُعدّ هذا التشبيه **تمثيلياً**؟",
    options: [
      "لأن وجه الشبه فيه صفة مفردة بسيطة هي اللون",
      "لأن الأداة ووجه الشبه محذوفان معاً",
      "لأن وجه الشبه فيه صورة مركّبة منتزعة من عدّة عناصر",
      "لأن المشبه به لم يُصرَّح به في الجملة",
    ],
    correctIndex: 2,
    explanation:
      "في **التشبيه التمثيلي** لا يكون وجه الشبه صفة مفردة، بل **صورة كاملة منتزعة من متعدد**: هنا شُبِّهت هيئة القليل الذي يتضاعف بالأجر العظيم بهيئة حبّة واحدة تنبت سبع سنابل في كل سنبلة مائة حبّة.",
  },
  {
    question:
      "🕵️ [التشبيه الضمني] قال الشاعر: «مَن يهُنْ يَسهُلِ الهوانُ عليهِ / ما لِجُرحٍ بميِّتٍ إيلامُ». ما الدليل القاطع على أن هذا التشبيه **ضمني**؟",
    options: [
      "استخدام أداة التشبيه «كأنَّ» في بداية البيت",
      "عدم التصريح بالمشبه والمشبه به في صورة تشبيه مألوفة، مع مجيء الشطر الثاني دليلاً وحكمةً تؤكد المعنى",
      "ذِكر وجه الشبه بشكل مباشر بعد حرف الجر «في»",
      "تقديم المشبه به على المشبه مع وجود الكاف",
    ],
    correctIndex: 1,
    explanation:
      "في **التشبيه الضمني** لا تظهر أداة تشبيه ولا تركيب تشبيهي مباشر، بل يُفهَم التشبيه من مضمون الكلام؛ حيث يُشَبَّه من اعتاد الذل فلا يتألم له بالميت الذي لا يشعر بالجرح، ويكون الشطر الثاني بمثابة **حجة أو حكمة**.",
  },
  {
    question:
      "🎯 [أغراض التشبيه] عندما نُشبِّه دواءً مريراً بـ«العلقم»، أو نُشبِّه وجهاً مشرقاً بـ«البدر»، ما الغرض البلاغي الأساسي في الحالتين على التوالي؟",
    options: [
      "تقبيح المشبه في الأولى، وتزيين المشبه في الثانية",
      "تزيين المشبه في الأولى، وبيان إمكان المشبه في الثانية",
      "بيان مقدار الحال في الأولى، وبيان الحال في الثانية",
      "لا غرض للتشبيه هنا سوى الزخرفة اللفظية",
    ],
    correctIndex: 0,
    explanation:
      "يتغيّر الغرض البلاغي حسب المشبه به المختار: تشبيه الدواء بـ«**العلقم**» غرضه **تقبيح المشبه** وتنفير المخاطب منه، بينما تشبيه الوجه بـ«**البدر**» غرضه **تزيين المشبه** وتحسين صورته في ذهن المتلقي.",
  },

  // ======================== 13–18. النص الحجاجي ========================
  {
    question:
      "🧭 [تعريف ومقصد] ما الهدف الأساسي الذي يسعى إليه الكاتب في **النص الحجاجي**؟",
    options: [
      "سرد أحداث متتابعة زمنياً قصد التسلية فقط",
      "وصف ملامح شخصية أو مكان بدقة حسية دون إبداء رأي",
      "الدفاع عن أطروحة أو دحض أطروحة مخالفة لإقناع المتلقي بالحجة والبرهان",
      "توجيه أوامر إدارية صرفة دون تعليل أو أدلة",
    ],
    correctIndex: 2,
    explanation:
      "**النص الحجاجي** يقوم على موقف ورأي واضحين (أطروحة أو أطروحة نقيض)، ويستثمر الكاتب فيه الحجج والبراهين والروابط المنطقية من أجل **التأثير في المتلقي وإقناعه**، بخلاف النص السردي أو الوصفي المحض.",
  },
  {
    question:
      "🏗️ [بنية النص الحجاجي] ما الترتيب المنطقي الغالب على البناء العام للنص الحجاجي المتكامل؟",
    options: [
      "وضعية البداية ← عنصر مخل ← عقدة ← حل ← وضعية نهاية",
      "طرح القضية والأطروحة (وقد تسبقها أطروحة نقيض) ← عرض الحجج والأدلة ← الاستنتاج أو الخلاصة",
      "وصف خارجي ← وصف داخلي ← حوار مسرحي فقط",
      "خاتمة واستنتاج ← سرد ذكريات الطفولة ← تعريف المعجم",
    ],
    correctIndex: 1,
    explanation:
      "البنية الحجاجية تسير وفق منطق استدلالي واضح: **مقدمة** تُقدّم الإشكال والأطروحة (أو الأطروحة النقيض)، يليها **عرض** يتضمّن الحجج والأمثلة والمناقشة، ثم **خاتمة** تُثبت الاستنتاج أو الرأي المدعوم. أمّا (بداية/عقدة/حل) فهي بنية **السرد**.",
  },
  {
    question:
      "📚 [أنواع الحجج] كتب تلميذ في مقالته: «تشير تقارير منظمة الصحة العالمية إلى أن 80% من الشباب الذين ينامون أقل من 7 ساعات يعانون من ضعف التركيز». ما نوع هذه الحجة؟",
    options: [
      "حجة استشهادية بالشعر القديم",
      "حجة واقعية / إحصائية (مدعومة بأرقام وتقارير رسمية)",
      "حجة عاطفية قائمة على الخيال",
      "تشبيه ضمني بلاغي",
    ],
    correctIndex: 1,
    explanation:
      "الاستناد إلى **الأرقام والنسب المئوية** وتقارير المؤسسات الموثوقة يُعدّ **حجة واقعية/إحصائية**، وهي من أقوى الحجج لأنها تُخرج الرأي من الذاتية إلى الموضوعية والبرهان الملموس.",
  },
  {
    question:
      "🔗 [الروابط الحجاجية] في الجملة: «يرى البعض أن الهاتف الذكي يسهِّل الدراسة، **لكنَّ** الإفراط في استعماله يشتِّت التركيز، **لذلك** وجب تقنين وقت استخدامه». ما وظيفة الرابطين البارزين على التوالي؟",
    options: [
      "التعليل، ثم التشبيه",
      "الاستدراك/التعارض، ثم الاستنتاج",
      "التفصيل، ثم القسم",
      "السرد الزمني، ثم النفي المطلق",
    ],
    correctIndex: 1,
    explanation:
      "**لكنَّ** رابط حجاجي يفيد **الاستدراك والتعارض** (للانتقال من الأطروحة النقيض إلى رأي الكاتب)، أمّا **لذلك** فيفيد **الاستنتاج** وترتيب النتيجة على ما سبقها من حجج.",
  },
  {
    question:
      "🔍 [مؤشرات الأسلوب الحجاجي] أيُّ مجموعة من المؤشرات اللغوية الآتية تدلّ على أننا أمام **نص حجاجي** لا نص سردي؟",
    options: [
      "ظروف الزمان المتسلسلة (في الصباح، ثم، وبعد يومين) وأفعال الحركة",
      "الصفات الحسية للألوان والأصوات والأحجام فقط",
      "الروابط المنطقية (بما أن، إذ، غير أن، وبالتالي) وأفعال الرأي واليقين (أرى، نؤكد، يعتقد)",
      "أدوات النداء والترجي والاستفهام التعجبي",
    ],
    correctIndex: 2,
    explanation:
      "يتميّز النص الحجاجي بحضور **الروابط المنطقية والاستدلالية** (السببية، الاستنتاج، الاستدراك) وبـ**أفعال الرأي والموقف** (أرى، أعتقد، يبدو، لا شك أن...) لإبراز حضور الكاتب ومنطقه في الإقناع.",
  },
  {
    question:
      "⚔️ [تطبيق وتحليل] اقرأ المقطع: «يزعم كثيرون أن القراءة الورقية قد انتهى عصرها أمام الشاشات الرقمية، غير أن الدراسات التربوية تُثبت أن الفهم العميق وتثبيت المعلومات يرتفعان مع الكتاب الورقي». ماذا تسمّى الجملة الأولى في البناء الحجاجي، وما الأسلوب الذي اعتمدته الجملة الثانية؟",
    options: [
      "الأولى: الاستنتاج النهائي | الثانية: أسلوب الوصف",
      "الأولى: الأطروحة النقيض (رأي الخصم) | الثانية: أسلوب الدحض والتفنيد بالحجة الواقعية",
      "الأولى: حجة السلطة | الثانية: تشبيه تمثيلي",
      "الأولى: خبر إنكاري | الثانية: أسلوب إنشائي طلبي",
    ],
    correctIndex: 1,
    explanation:
      "فعل «**يزعم كثيرون**» يقدّم **الأطروحة النقيض** (أي الرأي الذي لا يوافق عليه الكاتب)، ثم جاء الرابط «**غير أن**» متبوعاً بدراسات تربوية لتحقيق **الدحض والتفنيد** وتأسيس موقف الكاتب المدعوم بالبرهان.",
  },
];

export const BUILT_IN_QUIZ_PRESETS: BuiltInQuizPreset[] = [
  {
    id: 'tc-arabic-khabar-tashbih-hijaji',
    title: 'Quiz Arabe (TC Scientifique) : الخبر والتشبيه والنص الحجاجي',
    titleAr: 'الجذع المشترك علمي — الخبر وخروجه عن مقتضى الظاهر · التشبيه · النص الحجاجي (18 سؤالاً)',
    subtitleAr:
      'كويز تفاعلي متكامل يضم 6 أسئلة في الخبر وأضربه وخروجه عن مقتضى الظاهر، و6 أسئلة في التشبيه وأركانه وأنواعه وأغراضه، و6 أسئلة في النص الحجاجي وبنيته وحججه وروابطه مع تصحيح وشرح مفصل.',
    subtitleFr:
      '18 questions interactives (اللغة العربية — الجذع المشترك علمي) : الخبر وخروجه عن مقتضى الظاهر، التشبيه، والنص الحجاجي.',
    badge: 'كويز اللغة العربية جاهز فوراً · حسب المنهاج المغربي',
    level: 'الجذع المشترك',
    subject: 'اللغة العربية',
    isInternational: false,
    topics: ['الخبر وخروجه عن مقتضى الظاهر', 'التشبيه', 'النص الحجاجي'],
    questions: TC_ARABIC_KHABAR_TASHBIH_HIJAJI_QUESTIONS,
  },
  {
    id: 'tc-svt-le-sol-schema',
    title: 'Quiz SVT (TC BIOF) : Le sol — Schéma bilan (FR / AR)',
    titleAr: 'الجذع المشترك علمي (SVT BIOF) — خطاطة التربة Le sol (18 سؤالاً تفاعلياً)',
    subtitleAr:
      'أسئلة تفاعلية قوية مستخرجة بالكامل من خطاطة الدرس: تحليل الأسهم، حالات تطبيقية، مقارنات، أفخاخ الفروض، التأثير الفيزيائي والكيميائي، الكائنات الحية، وتدخلات الإنسان (+) و(−) مع شرح FR/AR.',
    subtitleFr:
      '18 questions interactives (lecture du schéma, cas pratiques, comparaisons, pièges d’examen) couvrant 100 % du schéma bilan PowerPoint avec explications détaillées FR/AR.',
    badge: 'أسئلة تفاعلية قوية من الخطاطة · شرح بالفرنسية والعربية',
    level: 'الجذع المشترك',
    subject: 'علوم الحياة والأرض',
    isInternational: true,
    topics: ['Les facteurs édaphiques (le sol)', 'Le sol'],
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-26_at_17.13.41_8a84eda8.jpeg',
    questions: TC_SVT_LE_SOL_QUESTIONS,
  },
  {
    id: 'tc-physique-atome-mouvement',
    title: "Quiz Tronc Commun Scientifique : L'atome & Le mouvement (FR / AR)",
    titleAr: "الجذع المشترك علمي — L'atome & Le mouvement (12 سؤالاً)",
    subtitleAr:
      '6 أسئلة في درس الحركة (Le mouvement) + 6 أسئلة في نموذج الذرة (Modèle de l’atome) مع تصحيح وشرح مفصل باللغتين.',
    subtitleFr:
      '6 questions sur Le mouvement + 6 questions sur Modèle de l’atome avec explications bilingues FR/AR.',
    badge: 'كويز جاهز فوري · شرح بالفرنسية والعربية',
    level: 'الجذع المشترك',
    subject: 'الفيزياء والكيمياء',
    isInternational: true,
    topics: ['Modèle de l’atome', 'Le mouvement'],
    questions: TC_ATOME_MOUVEMENT_QUESTIONS,
  },
];

export function findBuiltInQuiz(
  level: string,
  subject: string,
  topics: string[],
  numQuestions: number = 12
): QuizContent | null {
  const joined = topics.join(' ').toLowerCase();
  const isTC = level.includes('الجذع المشترك') || level.toLowerCase().includes('tronc commun');
  const isPhysics = subject.includes('الفيزياء') || subject.toLowerCase().includes('physique');
  const isSVT =
    subject.includes('علوم الحياة') ||
    subject.toLowerCase().includes('svt') ||
    subject.toLowerCase().includes('biologie');
  const isArabic = subject.includes('العربية') || subject.toLowerCase().includes('arabe');

  const mentionsKhabar =
    joined.includes('الخبر') || joined.includes('مقتضى الظاهر') || joined.includes('khabar');
  const mentionsTashbih =
    joined.includes('تشبيه') || joined.includes('التشبيه') || joined.includes('tashbih');
  const mentionsHijaji =
    joined.includes('الحجاجي') || joined.includes('حجاج') || joined.includes('hijaji');

  if (mentionsKhabar || mentionsTashbih || mentionsHijaji) {
    let selected: QuizQuestion[] = [];
    if (mentionsKhabar) selected = selected.concat(TC_ARABIC_KHABAR_TASHBIH_HIJAJI_QUESTIONS.slice(0, 6));
    if (mentionsTashbih) selected = selected.concat(TC_ARABIC_KHABAR_TASHBIH_HIJAJI_QUESTIONS.slice(6, 12));
    if (mentionsHijaji) selected = selected.concat(TC_ARABIC_KHABAR_TASHBIH_HIJAJI_QUESTIONS.slice(12, 18));

    if (selected.length === 0 || (isArabic && isTC && mentionsKhabar && mentionsTashbih && mentionsHijaji)) {
      selected = TC_ARABIC_KHABAR_TASHBIH_HIJAJI_QUESTIONS;
    }

    return {
      title: 'Quiz Arabe (TC Scientifique) : الخبر والتشبيه والنص الحجاجي',
      questions: selected.slice(0, Math.min(numQuestions, selected.length)),
    };
  }

  const mentionsSol =
    joined.includes('sol') ||
    joined.includes('édaphique') ||
    joined.includes('edaphique') ||
    joined.includes('التربة') ||
    joined.includes('التربوية');

  if (mentionsSol && (isTC || isSVT || joined.includes('le sol'))) {
    return {
      title: 'Quiz SVT (TC BIOF) : Le sol — Schéma bilan (FR / AR)',
      questions: TC_SVT_LE_SOL_QUESTIONS.slice(
        0,
        Math.min(numQuestions, TC_SVT_LE_SOL_QUESTIONS.length)
      ),
    };
  }

  const mentionsAtome =
    joined.includes('atome') || joined.includes('الذرة') || joined.includes('ذرة');
  const mentionsMouvement =
    joined.includes('mouvement') || joined.includes('الحركة') || joined.includes('حركة');

  if (!isTC && !isPhysics && !mentionsAtome && !mentionsMouvement) {
    return null;
  }

  if (mentionsAtome && mentionsMouvement) {
    return {
      title: "Quiz Tronc Commun Scientifique : L'atome & Le mouvement",
      questions: TC_ATOME_MOUVEMENT_QUESTIONS.slice(0, Math.min(numQuestions, TC_ATOME_MOUVEMENT_QUESTIONS.length)),
    };
  }

  if (mentionsMouvement) {
    const mouvementOnly = TC_ATOME_MOUVEMENT_QUESTIONS.slice(0, 6);
    return {
      title: 'Quiz Tronc Commun Scientifique : Le mouvement (الحركة)',
      questions: mouvementOnly.slice(0, Math.min(numQuestions, mouvementOnly.length)),
    };
  }

  if (mentionsAtome) {
    const atomeOnly = TC_ATOME_MOUVEMENT_QUESTIONS.slice(6, 12);
    return {
      title: "Quiz Tronc Commun Scientifique : Modèle de l'atome (نموذج الذرة)",
      questions: atomeOnly.slice(0, Math.min(numQuestions, atomeOnly.length)),
    };
  }

  return null;
}
