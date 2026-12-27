import soilProfileImg from '../src/assets/images/svt_soil_profile_1796822498606.jpg';
import berleseApparatusImg from '../src/assets/images/svt_berlese_apparatus_1796822499168.jpg';
import soilPermeabilityImg from '../src/assets/images/svt_soil_permeability_1796822500062.jpg';
import moroccanEcosystemImg from '../src/assets/images/svt_moroccan_ecosystem_1796822500496.jpg';
import climateBiomesImg from '../src/assets/images/svt_climate_biomes_1796822501677.jpg';
import plantReproductionImg from '../src/assets/images/svt_plant_reproduction_1796822501220.jpg';
import { InteractiveScene } from '../types';

export type VisualTag =
  | 'SOIL_PROFILE'
  | 'BERLESE'
  | 'PERMEABILITY'
  | 'ECOSYSTEM'
  | 'CLIMATE'
  | 'REPRODUCTION'
  | 'GENERAL';

interface VisualEntry {
  url: string;
  captionFr: string;
  captionAr: string;
}

const VISUAL_CATALOG: Record<Exclude<VisualTag, 'GENERAL'>, VisualEntry> = {
  SOIL_PROFILE: {
    url: soilProfileImg,
    captionFr: 'Coupe verticale d’un sol forestier : litière, humus, horizons minéraux et faune du sol',
    captionAr: 'مقطع عمودي للتربة الغابوية: الفرش الحرجي، الذبال، الآفاق المعدنية والكائنات الحية للتربة',
  },
  BERLESE: {
    url: berleseApparatusImg,
    captionFr: 'Dispositif de Berlèse : extraction et mise en évidence de la microfaune du sol',
    captionAr: 'جهاز بيرليز (Berlèse): استخلاص والكشف عن الكائنات الحية المجهرية للتربة',
  },
  PERMEABILITY: {
    url: soilPermeabilityImg,
    captionFr: 'Expérience de perméabilité et capacité de rétention en eau : sable, limon humifère et argile',
    captionAr: 'تجربة قياس النفاذية والقدرة على الاحتفاظ بالماء: التربة الرملية، الطميية الذبالية والطينية',
  },
  ECOSYSTEM: {
    url: moroccanEcosystemImg,
    captionFr: 'Écosystème forestier marocain : producteurs, consommateurs, décomposeurs et flux d’énergie',
    captionAr: 'الحميلة البيئية الغابوية بالمغرب: المنتجات، المستهلكات، المحللات وتدفق الطاقة',
  },
  CLIMATE: {
    url: climateBiomesImg,
    captionFr: 'Facteurs climatiques (précipitations, température, altitude) et étagement de la végétation',
    captionAr: 'العوامل المناخية (التساقطات، الحرارة، الارتفاع) وتوزيع الغطاء النباتي بالمغرب',
  },
  REPRODUCTION: {
    url: plantReproductionImg,
    captionFr: 'Reproduction sexuée chez les Angiospermes : pollinisation, fécondation et germination',
    captionAr: 'التوالد الجنسي عند كاسيات البذور: الأبر، الإخصاب وإنبات البذرة',
  },
};

export function isSvtSubject(subject: string): boolean {
  const s = (subject || '').toLowerCase();
  return s.includes('علوم الحياة') || s.includes('svt') || s.includes('sciences de la vie');
}

export function resolveSceneVisual(params: {
  subject: string;
  lessonTitle: string;
  scene: InteractiveScene;
  sceneIndex: number;
  isFrench: boolean;
}): { imageUrl: string; caption: string } | null {
  if (params.scene.imageUrl) {
    return {
      imageUrl: params.scene.imageUrl,
      caption: params.scene.imageCaption || params.scene.title,
    };
  }

  const combined = `${params.lessonTitle} ${params.scene.title} ${params.scene.badge} ${params.scene.keyPoints?.join(' ') || ''}`.toLowerCase();
  const svt = isSvtSubject(params.subject);
  const tag = params.scene.visualTag as VisualTag | undefined;

  let chosenKey: Exclude<VisualTag, 'GENERAL'> | null = null;

  if (tag && tag !== 'GENERAL' && VISUAL_CATALOG[tag]) {
    chosenKey = tag;
  } else if (
    combined.includes('berlèse') ||
    combined.includes('berlese') ||
    combined.includes('microfaune') ||
    combined.includes('بيرليز') ||
    combined.includes('حيوانات التربة') ||
    combined.includes('فونة')
  ) {
    chosenKey = 'BERLESE';
  } else if (
    combined.includes('perméabilité') ||
    combined.includes('rétention') ||
    combined.includes('texture') ||
    combined.includes('sable') ||
    combined.includes('argile') ||
    combined.includes('نفاذية') ||
    combined.includes('قوام') ||
    combined.includes('الاحتفاظ بالماء') ||
    combined.includes('رملي') ||
    combined.includes('طيني')
  ) {
    chosenKey = 'PERMEABILITY';
  } else if (
    combined.includes('édaphique') ||
    combined.includes('sol') ||
    combined.includes('humus') ||
    combined.includes('ph') ||
    combined.includes('calcicole') ||
    combined.includes('silicicole') ||
    combined.includes('التربوية') ||
    combined.includes('التربة') ||
    combined.includes('الذبال') ||
    combined.includes('توزيع الكائنات')
  ) {
    // Rotate soil visuals smoothly across scenes so the student sees different diagrams
    const soilRotation: Array<Exclude<VisualTag, 'GENERAL'>> = [
      'SOIL_PROFILE',
      'BERLESE',
      'PERMEABILITY',
      'SOIL_PROFILE',
      'ECOSYSTEM',
      'SOIL_PROFILE',
    ];
    chosenKey = soilRotation[params.sceneIndex % soilRotation.length];
  } else if (
    combined.includes('climat') ||
    combined.includes('précipitation') ||
    combined.includes('température') ||
    combined.includes('ombro') ||
    combined.includes('مناخ') ||
    combined.includes('تساقطات') ||
    combined.includes('حرارة')
  ) {
    chosenKey = 'CLIMATE';
  } else if (
    combined.includes('reproduction') ||
    combined.includes('fleur') ||
    combined.includes('pollen') ||
    combined.includes('germination') ||
    combined.includes('graine') ||
    combined.includes('التوالد') ||
    combined.includes('الزهرية') ||
    combined.includes('الإخصاب') ||
    combined.includes('الإنبات')
  ) {
    chosenKey = 'REPRODUCTION';
  } else if (svt) {
    const svtFallback: Array<Exclude<VisualTag, 'GENERAL'>> = [
      'ECOSYSTEM',
      'SOIL_PROFILE',
      'PERMEABILITY',
      'BERLESE',
      'CLIMATE',
      'ECOSYSTEM',
    ];
    chosenKey = svtFallback[params.sceneIndex % svtFallback.length];
  }

  if (!chosenKey) return null;

  const entry = VISUAL_CATALOG[chosenKey];
  return {
    imageUrl: entry.url,
    caption: params.scene.imageCaption || (params.isFrench ? entry.captionFr : entry.captionAr),
  };
}

export function getCuratedSvtInteractiveLesson(params: {
  level: string;
  subject: string;
  lessonTitle: string;
  isFrench: boolean;
}) {
  if (!isSvtSubject(params.subject)) return null;
  const lower = params.lessonTitle.toLowerCase();
  const isSoil =
    lower.includes('édaphique') ||
    lower.includes('sol') ||
    lower.includes('التربوية') ||
    lower.includes('التربة');
  const isClimate = lower.includes('climat') || lower.includes('مناخ');
  const isReproduction = lower.includes('reproduction') || lower.includes('التوالد');

  if (params.isFrench) {
    if (isSoil) {
      return {
        title: 'Les facteurs édaphiques (le sol) et la répartition des êtres vivants',
        subtitle: `${params.level} · SVT BIOF`,
        totalDurationLabel: '1 min 30 s',
        scenes: [
          {
            title: 'Le sol : un milieu complexe et vivant',
            badge: 'Introduction',
            visualType: 'INTRO',
            visualTag: 'SOIL_PROFILE',
            keyPoints: [
              'Le sol constitue le support et le réservoir d’eau et de sels minéraux des végétaux.',
              'Il résulte de l’altération de la roche mère et de l’activité des êtres vivants (humus).',
              'Il est organisé en couches superposées appelées horizons : litière, humus, horizon minéral.',
            ],
            highlightBox: 'Sol = Fraction minérale + Fraction organique (Humus) + Eau + Air + Êtres vivants',
            narration:
              'Le sol n’est pas un simple support inerte : c’est un milieu vivant structuré en horizons qui conditionne la répartition des plantes et des animaux.',
            durationSeconds: 15,
          },
          {
            title: 'Mise en évidence de la faune du sol : Appareil de Berlèse',
            badge: 'Expérience',
            visualType: 'CONCEPT',
            visualTag: 'BERLESE',
            keyPoints: [
              'Une lampe chauffe et éclaire l’échantillon de sol frais placé sur un tamis.',
              'La microfaune (lucifuge et hygrophile) fuit la chaleur et la sécheresse vers le bas.',
              'Les petits arthropodes, acariens et collemboles tombent dans le flacon d’alcool.',
            ],
            highlightBox: 'Rôle clé : fragmentation de la litière et aération du sol (humification)',
            narration:
              'Grâce au dispositif de Berlèse, on extrait la microfaune du sol qui fuit la lumière et la chaleur, révélant son rôle essentiel dans la décomposition de la matière organique.',
            durationSeconds: 16,
          },
          {
            title: 'Texture, perméabilité et rétention en eau',
            badge: 'Propriétés physiques',
            visualType: 'FORMULA',
            visualTag: 'PERMEABILITY',
            keyPoints: [
              'Sol sableux : forte perméabilité ($V_e$ élevé), très faible rétention en eau.',
              'Sol argileux : imperméable, retient l’eau mais risque d’asphyxie racinaire.',
              'Sol limoneux-humifère : équilibre idéal entre aération, perméabilité et réserve utile.',
            ],
            highlightBox: '$$\\text{Perméabilité} = \\frac{V_1}{t_2 - t_1} \\quad ; \\quad C_r = V - V_1$$',
            narration:
              'La texture du sol détermine sa perméabilité et sa capacité de rétention en eau, deux facteurs décisifs pour l’alimentation hydrique des végétaux.',
            durationSeconds: 16,
          },
          {
            title: 'Facteurs chimiques : pH du sol et calcaire',
            badge: 'Cas concrets',
            visualType: 'EXAMPLE',
            visualTag: 'SOIL_PROFILE',
            keyPoints: [
              'Plantes calcicoles : préfèrent les sols riches en calcium ($\\text{Ca}^{2+}$) et pH basique.',
              'Plantes silicicoles (ex. Chêne-liège, lupin) : exigent des sols acides pauvres en calcaire.',
              'Le chêne-liège est absent des sols calcaires car le calcium bloque l’absorption du fer et du potassium.',
            ],
            highlightBox: 'Chêne-liège (Quercus suber) = espèce silicicole (calcifuge)',
            narration:
              'Au Maroc, la répartition du chêne-liège illustre l’influence du pH et du calcaire : il se développe sur les sols siliceux acides et évite les terrains calcaires.',
            durationSeconds: 16,
          },
          {
            title: 'Vérification des acquis',
            badge: 'Checkpoint',
            visualType: 'CHECKPOINT',
            visualTag: 'BERLESE',
            keyPoints: ['Testez votre compréhension sur les propriétés du sol'],
            narration: 'Prenons un instant pour vérifier votre compréhension des facteurs édaphiques.',
            durationSeconds: 15,
            checkpointQuestion: {
              question: 'Pourquoi le chêne-liège est-il qualifié d’espèce silicicole (calcifuge) ?',
              options: [
                'Il nécessite un sol riche en calcaire et à pH basique',
                'Il pousse sur les sols siliceux acides et ne tolère pas l’excès de calcaire',
                'Il pousse uniquement dans les sols purement argileux saturés d’eau',
                'Il ne dépend d’aucun facteur édaphique',
              ],
              correctIndex: 1,
              explanation:
                'Le chêne-liège exige un sol acide ou neutre ; un excès de calcium (Ca²⁺) perturbe l’absorption des ions K⁺ et Fe²⁺ par ses racines.',
            },
          },
          {
            title: 'Synthèse et action des êtres vivants sur le sol',
            badge: 'Synthèse',
            visualType: 'SUMMARY',
            visualTag: 'ECOSYSTEM',
            keyPoints: [
              'Action mécanique : les vers de terre et racines aèrent le sol et mélangent les horizons.',
              'Action chimique : les micro-organismes transforment la litière en humus puis en sels minéraux.',
              'Relation réciproque : le sol influence les êtres vivants et les êtres vivants améliorent le sol.',
            ],
            highlightBox: 'Litière → Humus (Humification) → Sels minéraux (Minéralisation)',
            narration:
              'En résumé, il existe une interaction permanente entre le sol et les êtres vivants : le sol conditionne leur répartition et les organismes fertilisent le sol.',
            durationSeconds: 15,
          },
        ],
      };
    }

    return {
      title: params.lessonTitle,
      subtitle: `${params.level} · SVT BIOF`,
      totalDurationLabel: '1 min 20 s',
      scenes: [
        {
          title: params.lessonTitle,
          badge: 'Introduction',
          visualType: 'INTRO',
          visualTag: isClimate ? 'CLIMATE' : isReproduction ? 'REPRODUCTION' : 'ECOSYSTEM',
          keyPoints: [
            'Comprendre l’organisation et le fonctionnement des milieux naturels marocains.',
            'Identifier les relations entre les facteurs du milieu et les êtres vivants.',
          ],
          highlightBox: 'Programme National Marocain · Tronc Commun Scientifique',
          narration: `Découvrons ensemble les notions fondamentales de la leçon : ${params.lessonTitle}.`,
          durationSeconds: 14,
        },
        {
          title: 'Observation et démarche expérimentale',
          badge: 'Analyse',
          visualType: 'CONCEPT',
          visualTag: isClimate ? 'CLIMATE' : isReproduction ? 'REPRODUCTION' : 'SOIL_PROFILE',
          keyPoints: [
            'Analyser les paramètres physico-chimiques et biologiques du milieu étudié.',
            'Mettre en relation les observations de terrain et les expériences de laboratoire.',
          ],
          highlightBox: 'Observation → Hypothèse → Expérimentation → Conclusion',
          narration: 'La démarche scientifique permet de relier les facteurs mesurés sur le terrain à la répartition des espèces.',
          durationSeconds: 15,
        },
        {
          title: 'Points clés à retenir pour le contrôle',
          badge: 'Synthèse',
          visualType: 'SUMMARY',
          visualTag: 'ECOSYSTEM',
          keyPoints: [
            'Maîtriser les définitions scientifiques et les schémas d’interprétation.',
            'Savoir analyser un graphique ou un tableau expérimental.',
          ],
          highlightBox: 'Révision ciblée pour le Contrôle Continu',
          narration: 'Retenez ces principes essentiels pour réussir vos exercices et contrôles en SVT.',
          durationSeconds: 14,
        },
      ],
    };
  }

  return {
    title: params.lessonTitle,
    subtitle: `${params.level} · علوم الحياة والأرض`,
    totalDurationLabel: '1 min 25 s',
    scenes: [
      {
        title: 'التربة وسط حي ومتعدد المكونات',
        badge: 'تقديم',
        visualType: 'INTRO',
        visualTag: isSoil ? 'SOIL_PROFILE' : isClimate ? 'CLIMATE' : isReproduction ? 'REPRODUCTION' : 'ECOSYSTEM',
        keyPoints: [
          'تمثل التربة دعامة أساسية للنباتات ومخزناً للماء والأملاح المعدنية.',
          'تتشكل التربة من مكونات معدنية وعضوية (الذبال) وكائنات حية متنوعة.',
          'تنتظم التربة عمودياً في طبقات متميزة تسمى الآفاق التربوية.',
        ],
        highlightBox: 'التربة = مكونات معدنية + ذبال + ماء + هواء + كائنات حية',
        narration: 'تعتبر التربة وسطاً حيوياً معقداً يتحكم بخصائصه الفيزيائية والكيميائية في توزيع الكائنات الحية.',
        durationSeconds: 15,
      },
      {
        title: 'الكشف عن كائنات التربة بجهاز بيرليز',
        badge: 'تجربة',
        visualType: 'CONCEPT',
        visualTag: 'BERLESE',
        keyPoints: [
          'يسلط المصباح الضوء والحرارة على عينة التربة الموضوعة فوق الغربال.',
          'تهرب الكائنات المجهرية المحبة للرطوبة والظلام نحو الأسفل.',
          'تسقط المتعضيات الدقيقة في إناء الكحول قصد ملاحظتها بالمجهر.',
        ],
        highlightBox: 'الدور البيئي: تفتيت الفرش الحرجي وتهوية التربة',
        narration: 'يمكّن جهاز بيرليز من استخلاص الفونة الدقيقة للتربة، والتي تساهم في تفكيك البقايا العضوية وتخصيب التربة.',
        durationSeconds: 15,
      },
      {
        title: 'القوام والنفاذية والقدرة على الاحتفاظ بالماء',
        badge: 'الخصائص الفيزيائية',
        visualType: 'FORMULA',
        visualTag: 'PERMEABILITY',
        keyPoints: [
          'التربة الرملية: نفاذية مرتفعة جداً وقدرة ضعيفة على الاحتفاظ بالماء.',
          'التربة الطينية: نفاذية ضعيفة جداً وتعرض الجذور للاختناق عند التشبع.',
          'التربة الطميية الذبالية: توازن مثالي يلائم نمو أغلب النباتات.',
        ],
        highlightBox: 'النفاذية والاحتفاظ بالماء يحددان توفر الماء الصالح للاستغلال من طرف النبات',
        narration: 'تختلف قدرة التربة على تمرير الماء والاحتفاظ به حسب قوامها ونسبة الذبال بها.',
        durationSeconds: 16,
      },
      {
        title: 'تأثير التربة والكائنات الحية بشكل متبادل',
        badge: 'خلاصة',
        visualType: 'SUMMARY',
        visualTag: 'ECOSYSTEM',
        keyPoints: [
          'تأثير كيميائي: بعض النباتات تفضل التربة الكلسية وأخرى تتجنب الكلس مثل البلوط الفليني.',
          'تأثير ميكانيكي وبيولوجي: ديدان الأرض والمتعضيات المجهرية تهوي التربة وتحول الذبال إلى أملاح معدنية.',
        ],
        highlightBox: 'الفرش الحرجي ← الذبال (التذبل) ← أملاح معدنية (التمعدن)',
        narration: 'تجمع التربة والكائنات الحية علاقة تأثير متبادل تضمن خصوبة التربة وتوازن الحميلة البيئية.',
        durationSeconds: 15,
      },
    ],
  };
}
