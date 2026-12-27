export interface LessonSection {
  id: string;
  number: string;
  titleFr: string;
  titleAr: string;
  contentFr: string;
  noteAr: string;
  formulaBox?: string;
}

export interface LessonExercise {
  id: string;
  level: string;
  titleFr: string;
  statementFr: string;
  solutionFr: string;
  explanationAr: string;
}

export interface BuiltInLessonPack {
  id: string;
  badge: string;
  level: string;
  subject: string;
  isInternational: boolean;
  semester: string;
  titleFr: string;
  titleAr: string;
  subtitleFr: string;
  subtitleAr: string;
  matchKeys: string[];
  sections: LessonSection[];
  exercises: LessonExercise[];
  summaryMarkdown: string;
}

export const BUILT_IN_LESSON_PACKS: BuiltInLessonPack[] = [
  {
    id: 'tc-math-la-droite-dans-le-plan',
    badge: 'Tronc Commun Scientifique · Math BIOF',
    level: 'الجذع المشترك',
    subject: 'الرياضيات',
    isInternational: true,
    semester: 'Semestre 2',
    titleFr: 'La droite dans le plan',
    titleAr: 'المستقيم في المستوى',
    subtitleFr:
      'Cours complet (repère, déterminant, équation cartésienne, représentation paramétrique, équation réduite, positions relatives) + 6 exercices corrigés.',
    subtitleAr:
      'شرح مفصل حسب المنهاج المغربي (المعلم، المحددة، المعادلة الديكارتية، التمثيل البارامتري، المعادلة المختصرة، والأوضاع النسبية) مع 6 تمارين محلولة.',
    matchKeys: ['la droite dans le plan', 'المستقيم في المستوى', 'droite dans le plan'],
    sections: [
      {
        id: 'repere',
        number: '1',
        titleFr: 'Repère du plan, coordonnées et déterminant',
        titleAr: 'المعلم في المستوى، الإحداثيات والمحددة',
        contentFr: `On munit le plan d'un repère $(O, \\vec{i}, \\vec{j})$. Soient $A(x_A ; y_A)$, $B(x_B ; y_B)$, $\\vec{u}(x ; y)$ et $\\vec{v}(x' ; y')$.

- **Coordonnées du vecteur $\\overrightarrow{AB}$ :** $\\overrightarrow{AB}(x_B - x_A \\,;\\, y_B - y_A)$.
- **Milieu $I$ du segment $[AB]$ :** $I\\left(\\dfrac{x_A + x_B}{2} \\,;\\, \\dfrac{y_A + y_B}{2}\\right)$.
- **Distance $AB$** *(dans un repère **orthonormé** uniquement)* : $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$.
- **Déterminant de deux vecteurs :** $\\det(\\vec{u}, \\vec{v}) = \\begin{vmatrix} x & x' \\\\ y & y' \\end{vmatrix} = x y' - x' y$.
- **Condition de colinéarité :** $\\vec{u}$ et $\\vec{v}$ sont colinéaires $\\iff \\det(\\vec{u}, \\vec{v}) = 0$.
- **Points alignés :** $A, B, C$ sont alignés $\\iff \\det(\\overrightarrow{AB}, \\overrightarrow{AC}) = 0$.`,
        noteAr:
          'قاعدة ذهبية: لحساب استقامية ثلاث نقط أو توازي متجهتين نحسب المحددة (déterminant)؛ إذا كانت تساوي 0 فالمتجهتان مستقيميتان. انتبه: صيغة المسافة لا تُستعمل إلا في معلم متعامد ممنظم.',
        formulaBox:
          '$$\\det(\\vec{u},\\vec{v}) = x y\' - x\' y = 0 \\iff \\vec{u} \\text{ et } \\vec{v} \\text{ colinéaires}$$',
      },
      {
        id: 'param',
        number: '2',
        titleFr: 'Vecteur directeur et représentation paramétrique',
        titleAr: 'المتجهة الموجهة والتمثيل البارامتري لمستقيم',
        contentFr: `Un vecteur non nul $\\vec{u}(a ; b)$ est un **vecteur directeur** d'une droite $(D)$ s'il a la même direction que $(D)$.

Une droite $(D)$ passant par $A(x_A ; y_A)$ et dirigée par $\\vec{u}(a ; b)$ est l'ensemble des points $M(x ; y)$ tels que $\\overrightarrow{AM} = t\\vec{u}$ ($t \\in \\mathbb{R}$), ce qui donne la **représentation paramétrique** :

$$\\begin{cases} x = x_A + a\\,t \\\\ y = y_A + b\\,t \\end{cases} \\quad (t \\in \\mathbb{R})$$

- **Vérifier qu'un point $C(x_C ; y_C) \\in (D)$ :** on résout le système ; on doit trouver **la même valeur du paramètre $t$** dans les deux équations.
- Si $t = 0$, on retrouve le point $A$.`,
        noteAr:
          'التمثيل البارامتري يعتمد على نقطة معلومة A(x_A, y_A) ومتجهة موجهة u(a, b). لمعرفة هل نقطة تنتمي للمستقيم نعوض إحداثياتها ونبحث عن t؛ إذا حصلنا على نفس قيمة t في المعادلتين فهي تنتمي إلى المستقيم.',
        formulaBox:
          '$$(D): \\begin{cases} x = x_A + at \\\\ y = y_A + bt \\end{cases} \\; (t \\in \\mathbb{R}), \\quad \\vec{u}(a;b) \\neq \\vec{0}$$',
      },
      {
        id: 'cartesienne',
        number: '3',
        titleFr: 'Équation cartésienne d’une droite',
        titleAr: 'المعادلة الديكارتية لمستقيم',
        contentFr: `Toute droite $(D)$ du plan admet une **équation cartésienne** de la forme :

$$ax + by + c = 0 \\quad \\text{avec } (a ; b) \\neq (0 ; 0)$$

- Le vecteur **$\\vec{u}(-b ; a)$** est un **vecteur directeur** de $(D)$.
- **Méthode rapide pour trouver l'équation de $(D) = D(A ; \\vec{u})$ :**
  $$M(x ; y) \\in (D) \\iff \\det(\\overrightarrow{AM}, \\vec{u}) = 0$$
- **Autre méthode :** si on connaît un vecteur directeur $\\vec{u}(\\alpha ; \\beta)$, on pose directement $-b = \\alpha$ et $a = \\beta$, puis on remplace les coordonnées de $A$ pour trouver $c$.
- **Passage de paramétrique à cartésienne :** on élimine le paramètre $t$ entre les deux équations.`,
        noteAr:
          'كل مستقيم له معادلة ديكارتية من الشكل ax + by + c = 0. المتجهة الموجهة له هي مباشرة u(-b ; a). لإيجاد المعادلة انطلاقاً من نقطة ومتجهة موجهة، نحسب det(AM, u) = 0 ثم نبسط التعبير.',
        formulaBox:
          '$$(D): ax + by + c = 0 \\implies \\vec{u}(-b\\,;\\,a) \\text{ est vecteur directeur de } (D)$$',
      },
      {
        id: 'reduite',
        number: '4',
        titleFr: 'Équation réduite et pente (coefficient directeur)',
        titleAr: 'المعادلة المختصرة والمعامل الموجه (الميل)',
        contentFr: `Si la droite $(D)$ n'est **pas parallèle à l'axe des ordonnées** ($b \\neq 0$), son équation cartésienne peut s'écrire sous la forme **réduite** :

$$y = m x + p$$

- **$m$** est le **coefficient directeur (la pente)** : si $A(x_A ; y_A)$ et $B(x_B ; y_B)$ appartiennent à $(D)$ avec $x_A \\neq x_B$, alors :
  $$m = \\dfrac{y_B - y_A}{x_B - x_A}$$
- **$p$** est l'**ordonnée à l'origine** (la droite coupe l'axe $(Oy)$ au point $P(0 ; p)$).
- Le vecteur **$\\vec{u}(1 ; m)$** est un vecteur directeur de $(D)$.
- **Cas particuliers :**
  - Droite parallèle à $(Ox)$ *(horizontale)* : $y = k$ *(pente $m = 0$)*.
  - Droite parallèle à $(Oy)$ *(verticale)* : $x = k$ *(n'admet pas d'équation réduite)*.`,
        noteAr:
          'المعادلة المختصرة تُكتب y = mx + p بشرط ألا يكون المستقيم عمودياً (موازياً لمحور الأراتيب). الميل m يُحسب بفرق الأراتيب على فرق الأفاصيل، والمستقيم الموازي لمحور الأراتيب معادلته x = k.',
        formulaBox:
          '$$m = \\dfrac{y_B - y_A}{x_B - x_A} \\quad \\text{et} \\quad \\vec{u}(1\\,;\\,m) \\text{ dirige } y = mx + p$$',
      },
      {
        id: 'positions',
        number: '5',
        titleFr: 'Positions relatives et orthogonalité de deux droites',
        titleAr: 'الأوضاع النسبية وتعـامد مستقيمين',
        contentFr: `Soient $(D): ax + by + c = 0$ de vecteur directeur $\\vec{u}(-b ; a)$ et $(D'): a'x + b'y + c' = 0$ de vecteur directeur $\\vec{v}(-b' ; a')$.

| Condition | Position relative | Intersection |
| :--- | :--- | :--- |
| $\\det(\\vec{u}, \\vec{v}) = 0 \\iff ab' - a'b = 0$ | **$(D) \\parallel (D')$** *(parallèles ou confondues)* | $\\emptyset$ si distinctes, ou $(D)$ si confondues |
| $\\det(\\vec{u}, \\vec{v}) \\neq 0 \\iff ab' - a'b \\neq 0$ | **$(D)$ et $(D')$ sécantes** | Un unique point $K$ (solution du système) |

- **Avec les équations réduites** $(D): y = mx + p$ et $(D'): y = m'x + p'$ :
  - **Parallèles :** $m = m'$ *(et $p \\neq p'$ : strictement parallèles ; $p = p'$ : confondues)*.
  - **Sécantes :** $m \\neq m'$.
  - **Perpendiculaires** *(en repère **orthonormé** uniquement)* : $m \\times m' = -1$ (ou $aa' + bb' = 0$).`,
        noteAr:
          'إذا كان للمستقيمين نفس الميل (m = m\') فهما متوازيان. إذا كان ab\' - a\'b ≠ 0 فهما متقاطعان في نقطة وحيدة نجدها بحل نظمة المعادلتين. وفي معلم متعامد ممنظم، يتعامدان إذا كان جداء ميليهما يساوي 1- أو aa\' + bb\' = 0.',
        formulaBox:
          '$$(D) \\perp (D\') \\iff m \\cdot m\' = -1 \\iff a a\' + b b\' = 0 \\; (\\text{repère orthonormé})$$',
      },
    ],
    exercises: [
      {
        id: 'ex1',
        level: 'Application directe',
        titleFr: 'Coordonnées, milieu, distance et alignement',
        statementFr: `Dans un repère orthonormé $(O, \\vec{i}, \\vec{j})$, on considère les points $A(1 ; 2)$, $B(5 ; 4)$ et $C(-3 ; 0)$.

1. Calculer les coordonnées du vecteur $\\overrightarrow{AB}$ et celles du milieu $I$ de $[AB]$.
2. Calculer la distance $AB$.
3. Montrer que les points $A, B$ et $C$ sont alignés.`,
        solutionFr: `1. **Vecteur $\\overrightarrow{AB}$ et milieu $I$ :**
   - $\\overrightarrow{AB}(x_B - x_A ; y_B - y_A) = (5 - 1 ; 4 - 2) = (4 ; 2)$.
   - $I\\left(\\dfrac{1 + 5}{2} ; \\dfrac{2 + 4}{2}\\right) = I(3 ; 3)$.

2. **Distance $AB$ :**
   - Le repère étant orthonormé : $AB = \\sqrt{4^2 + 2^2} = \\sqrt{16 + 4} = \\sqrt{20} = 2\\sqrt{5}$.

3. **Alignement de $A, B, C$ :**
   - On calcule $\\overrightarrow{AC}(-3 - 1 ; 0 - 2) = (-4 ; -2)$.
   - $\\det(\\overrightarrow{AB}, \\overrightarrow{AC}) = \\begin{vmatrix} 4 & -4 \\\\ 2 & -2 \\end{vmatrix} = 4(-2) - (-4)(2) = -8 + 8 = 0$.
   - Les vecteurs $\\overrightarrow{AB}$ et $\\overrightarrow{AC}$ sont colinéaires, donc **$A, B$ et $C$ sont alignés**.`,
        explanationAr:
          'لحساب إحداثيات المتجهة AB نطرح إحداثيات البداية A من النهاية B. ولإثبات أن النقط الثلاث مستقيمية حسبنا محددة المتجهتين AB و AC فوجدناها تساوي صفراً.',
      },
      {
        id: 'ex2',
        level: 'Fondamental',
        titleFr: 'Équation cartésienne d’une droite (AB)',
        statementFr: `On considère les points $A(2 ; -1)$ et $B(4 ; 3)$.

1. Déterminer une équation cartésienne de la droite $(AB)$.
2. Le point $E(1 ; -3)$ appartient-il à $(AB)$ ? Justifier.
3. Déterminer la valeur du réel $k$ pour que $F(k ; 5) \\in (AB)$.`,
        solutionFr: `1. **Équation cartésienne de $(AB)$ :**
   - Le vecteur $\\overrightarrow{AB}(4 - 2 ; 3 - (-1)) = (2 ; 4)$ est un vecteur directeur de $(AB)$.
   - Pour tout point $M(x ; y)$, $\\overrightarrow{AM}(x - 2 ; y + 1)$.
   - $M \\in (AB) \\iff \\det(\\overrightarrow{AM}, \\overrightarrow{AB}) = 0 \\iff 4(x - 2) - 2(y + 1) = 0$.
   - Soit $4x - 8 - 2y - 2 = 0 \\iff 4x - 2y - 10 = 0$.
   - En simplifiant par $2$ : **$(AB): 2x - y - 5 = 0$**.

2. **Appartenance de $E(1 ; -3)$ :**
   - On remplace dans l'équation : $2(1) - (-3) - 5 = 2 + 3 - 5 = 0$.
   - Donc **$E \\in (AB)$**.

3. **Valeur de $k$ pour $F(k ; 5) \\in (AB)$ :**
   - $2k - 5 - 5 = 0 \\iff 2k = 10 \\iff \\mathbf{k = 5}$.`,
        explanationAr:
          'الأبسط هو أخذ المتجهة AB كمتجهة موجهة ثم كتابة det(AM, AB) = 0. بعدها يمكن قسمة المعادلة على 2 لتبسيطها. للتحقق من انتماء نقطة نعوض (x, y) في المعادلة ونتأكد من الحصول على 0.',
      },
      {
        id: 'ex3',
        level: 'Fondamental',
        titleFr: 'Représentation paramétrique et passage à la cartésienne',
        statementFr: `Soit $(D)$ la droite passant par $A(-1 ; 3)$ et dirigée par $\\vec{u}(2 ; -1)$.

1. Donner une représentation paramétrique de la droite $(D)$.
2. Vérifier si les points $P(3 ; 1)$ et $Q(1 ; 4)$ appartiennent à $(D)$.
3. En déduire une équation cartésienne de $(D)$.`,
        solutionFr: `1. **Représentation paramétrique :**
   $$\\begin{cases} x = -1 + 2t \\\\ y = 3 - t \\end{cases} \\quad (t \\in \\mathbb{R})$$

2. **Appartenance de $P(3 ; 1)$ et $Q(1 ; 4)$ :**
   - Pour $P(3 ; 1)$ : $\\begin{cases} 3 = -1 + 2t \\implies t = 2 \\\\ 1 = 3 - t \\implies t = 2 \\end{cases}$. Même valeur de $t$, donc **$P \\in (D)$**.
   - Pour $Q(1 ; 4)$ : $\\begin{cases} 1 = -1 + 2t \\implies t = 1 \\\\ 4 = 3 - t \\implies t = -1 \\end{cases}$. Valeurs différentes ($1 \\neq -1$), donc **$Q \\notin (D)$**.

3. **Équation cartésienne de $(D)$ :**
   - De la 2ème équation, on tire $t = 3 - y$.
   - On remplace dans la 1ère équation : $x = -1 + 2(3 - y) = -1 + 6 - 2y = 5 - 2y$.
   - D'où **$(D): x + 2y - 5 = 0$**.`,
        explanationAr:
          'للمرور من التمثيل البارامتري إلى المعادلة الديكارتية، نعزل الوسيط t في إحدى المعادلتين ثم نعوضه في المعادلة الأخرى لتختفي t.',
      },
      {
        id: 'ex4',
        level: 'Intermédiaire',
        titleFr: 'Équation réduite et droite parallèle',
        statementFr: `Soit $(D)$ la droite d'équation cartésienne $3x - 2y + 4 = 0$.

1. Déterminer l'équation réduite de $(D)$ et préciser sa pente $m$ ainsi que son ordonnée à l'origine $p$.
2. Déterminer un vecteur directeur de $(D)$.
3. Déterminer l'équation réduite de la droite $(\\Delta)$ passant par $K(2 ; -1)$ et parallèle à $(D)$.`,
        solutionFr: `1. **Équation réduite de $(D)$ :**
   - $3x - 2y + 4 = 0 \\iff 2y = 3x + 4 \\iff \\mathbf{y = \\dfrac{3}{2}x + 2}$.
   - Pente : $m = \\dfrac{3}{2}$ ; ordonnée à l'origine : $p = 2$.

2. **Vecteur directeur :**
   - À partir de l'équation réduite : $\\vec{u}\\left(1 ; \\dfrac{3}{2}\\right)$ (ou à partir de la cartésienne : $\\vec{v}(2 ; 3)$, qui est colinéaire à $\\vec{u}$).

3. **Droite $(\\Delta)$ parallèle à $(D)$ passant par $K(2 ; -1)$ :**
   - Comme $(\\Delta) \\parallel (D)$, elles ont la même pente : $m' = \\dfrac{3}{2}$, donc $(\\Delta): y = \\dfrac{3}{2}x + p'$.
   - $K(2 ; -1) \\in (\\Delta) \\implies -1 = \\dfrac{3}{2}(2) + p' \\implies -1 = 3 + p' \\implies p' = -4$.
   - D'où **$(\Delta): y = \\dfrac{3}{2}x - 4$**.`,
        explanationAr:
          'لكتابة المعادلة المختصرة نعزل y وحده في طرف. بما أن (Δ) يوازي (D)، نحتفظ بنفس الميل 3/2 ثم نعوض إحداثيات النقطة K لحساب p\'.',
      },
      {
        id: 'ex5',
        level: 'Intermédiaire',
        titleFr: 'Positions relatives et point d’intersection',
        statementFr: `On considère les deux droites : $(D_1): 2x + y - 5 = 0$ et $(D_2): x - y - 1 = 0$.

1. Montrer que $(D_1)$ et $(D_2)$ sont sécantes.
2. Déterminer les coordonnées de leur point d'intersection $M$.`,
        solutionFr: `1. **Position relative :**
   - $(D_1)$ a pour vecteur directeur $\\vec{u}_1(-1 ; 2)$ (ou pente $m_1 = -2$).
   - $(D_2)$ a pour vecteur directeur $\\vec{u}_2(1 ; 1)$ (ou pente $m_2 = 1$).
   - $\\det(\\vec{u}_1, \\vec{u}_2) = (-1)(1) - (1)(2) = -1 - 2 = -3 \\neq 0$.
   - Donc **$(D_1)$ et $(D_2)$ sont sécantes**.

2. **Point d'intersection $M$ :**
   - On résout le système :
     $$\\begin{cases} 2x + y = 5 \\\\ x - y = 1 \\end{cases}$$
   - En additionnant les deux équations : $3x = 6 \\implies x = 2$.
   - En remplaçant dans la 2ème : $2 - y = 1 \\implies y = 1$.
   - Le point d'intersection est **$M(2 ; 1)$**.`,
        explanationAr:
          'قبل حل النظمة، نتحقق أولاً أن المحددة تخالف 0 لنؤكد أن المستقيمين متقاطعان. بعد ذلك نجمع المعادلتين لاختصار y وإيجاد x ثم y.',
      },
      {
        id: 'ex6',
        level: 'Synthèse (type Contrôle)',
        titleFr: 'Parallélisme, perpendicularité et droite remarquable',
        statementFr: `Dans un repère **orthonormé** $(O, \\vec{i}, \\vec{j})$, on considère la droite $(D): y = -2x + 3$ et le point $A(4 ; 1)$.

1. Déterminer l'équation réduite de la droite $(D')$ passant par $A$ et **perpendiculaire** à $(D)$.
2. Calculer les coordonnées du projeté orthogonal $H$ de $A$ sur $(D)$.`,
        solutionFr: `1. **Équation de $(D') \\perp (D)$ :**
   - La pente de $(D)$ est $m = -2$.
   - Puisque le repère est orthonormé et $(D') \\perp (D)$, la pente $m'$ de $(D')$ vérifie : $m \\cdot m' = -1 \\implies -2m' = -1 \\implies m' = \\dfrac{1}{2}$.
   - Ainsi $(D'): y = \\dfrac{1}{2}x + p'$.
   - $A(4 ; 1) \\in (D') \\implies 1 = \\dfrac{1}{2}(4) + p' \\implies 1 = 2 + p' \\implies p' = -1$.
   - D'où **$(D'): y = \\dfrac{1}{2}x - 1$**.

2. **Projeté orthogonal $H$ (intersection de $(D)$ et $(D')$) :**
   - On résout : $-2x + 3 = \\dfrac{1}{2}x - 1 \\iff 4 = \\dfrac{5}{2}x \\iff x = \\dfrac{8}{5}$.
   - Puis $y = -2\\left(\\dfrac{8}{5}\\right) + 3 = -\\dfrac{16}{5} + \\dfrac{15}{5} = -\\dfrac{1}{5}$.
   - Donc **$H\\left(\\dfrac{8}{5} ; -\\dfrac{1}{5}\\right)$**.`,
        explanationAr:
          'هذا تمرين كلاسيكي جداً في الفروض: لإيجاد المسقط العمودي H لـ A على (D)، نجد أولاً معادلة المستقيم العمودي (D\') المار من A (بقاعدة m × m\' = -1)، ثم نحسب نقطة تقاطع (D) و (D\').',
      },
    ],
    summaryMarkdown: `# La droite dans le plan — Tronc Commun Scientifique (BIOF)

## 1. Repère du plan, coordonnées et déterminant
Pour $A(x_A ; y_A)$, $B(x_B ; y_B)$, $\\vec{u}(x ; y)$ et $\\vec{v}(x' ; y')$ :
- $\\overrightarrow{AB}(x_B - x_A \\,;\\, y_B - y_A)$
- Milieu $I$ de $[AB]$ : $I\\left(\\dfrac{x_A + x_B}{2} \\,;\\, \\dfrac{y_A + y_B}{2}\\right)$
- Distance *(repère orthonormé)* : $AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$
- Déterminant : $\\det(\\vec{u}, \\vec{v}) = xy' - x'y$
- **Colinéarité :** $\\det(\\vec{u}, \\vec{v}) = 0 \\iff \\vec{u}$ et $\\vec{v}$ colinéaires
- **Points alignés :** $A, B, C$ alignés $\\iff \\det(\\overrightarrow{AB}, \\overrightarrow{AC}) = 0$

## 2. Représentation paramétrique
La droite $(D)$ passant par $A(x_A ; y_A)$ de vecteur directeur $\\vec{u}(a ; b)$ :
$$\\begin{cases} x = x_A + at \\\\ y = y_A + bt \\end{cases} \\quad (t \\in \\mathbb{R})$$

## 3. Équation cartésienne
Toute droite admet une équation cartésienne :
$$ax + by + c = 0 \\quad ((a;b) \\neq (0;0))$$
- **Vecteur directeur :** $\\vec{u}(-b ; a)$
- **Méthode :** $M(x;y) \\in D(A;\\vec{u}) \\iff \\det(\\overrightarrow{AM}, \\vec{u}) = 0$

## 4. Équation réduite et pente
Si la droite n'est pas parallèle à $(Oy)$ :
$$y = mx + p, \\qquad m = \\dfrac{y_B - y_A}{x_B - x_A}, \\qquad \\vec{u}(1 ; m)$$
- Horizontale : $y = k$ ; Verticale : $x = k$.

## 5. Positions relatives & orthogonalité
- **Parallèles :** $ab' - a'b = 0 \\iff m = m'$
- **Sécantes :** $ab' - a'b \\neq 0 \\iff m \\neq m'$
- **Perpendiculaires** *(repère orthonormé)* : $aa' + bb' = 0 \\iff m \\cdot m' = -1$

---

## Exercices corrigés essentiels
1. **Ex 1 ($A(1;2), B(5;4), C(-3;0)$) :** $\\overrightarrow{AB}(4;2)$, $I(3;3)$, $AB = 2\\sqrt{5}$, $\\det(\\overrightarrow{AB}, \\overrightarrow{AC}) = 0 \\implies$ alignés.
2. **Ex 2 ($A(2;-1), B(4;3)$) :** $(AB): 2x - y - 5 = 0$. $E(1;-3) \\in (AB)$ et $F(k;5) \\in (AB) \\implies k = 5$.
3. **Ex 3 ($A(-1;3), \\vec{u}(2;-1)$) :** Paramétrique $x = -1 + 2t,\\; y = 3 - t$. Cartésienne : $x + 2y - 5 = 0$.
4. **Ex 4 ($(D): 3x - 2y + 4 = 0$) :** Réduite $y = \\frac{3}{2}x + 2$. Parallèle par $K(2;-1)$ : $y = \\frac{3}{2}x - 4$.
5. **Ex 5 ($(D_1): 2x+y-5=0$, $(D_2): x-y-1=0$) :** Sécantes en $M(2;1)$.
6. **Ex 6 ($(D): y=-2x+3$, $A(4;1)$) :** Perpendiculaire $(D'): y = \\frac{1}{2}x - 1$. Projeté orthogonal $H\\left(\\frac{8}{5}; -\\frac{1}{5}\\right)$.
`,
  },
];

export function findBuiltInLessonPack(
  level?: string,
  subject?: string,
  lessonTitle?: string
): BuiltInLessonPack | null {
  if (!lessonTitle) return null;
  const q = lessonTitle.trim().toLowerCase();
  return (
    BUILT_IN_LESSON_PACKS.find((pack) => {
      const levelOk = !level || pack.level === level;
      const subjectOk = !subject || pack.subject === subject;
      const titleHit = pack.matchKeys.some((k) => q.includes(k.toLowerCase()));
      return titleHit && levelOk && subjectOk;
    }) ||
    BUILT_IN_LESSON_PACKS.find((pack) =>
      pack.matchKeys.some((k) => q.includes(k.toLowerCase()))
    ) ||
    null
  );
}
