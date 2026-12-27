import { InteractiveLesson } from "../types";

export const audioUtils = {
  decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  },
  encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  },
  async decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    // Detect WAV containers before decoding raw PCM data.
    const isWav =
      data.byteLength >= 12 &&
      data[0] === 0x52 &&
      data[1] === 0x49 &&
      data[2] === 0x46 &&
      data[3] === 0x46;

    if (isWav) {
      const wavSlice = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
      return await ctx.decodeAudioData(wavSlice);
    }

    const sampleCount = Math.floor(data.byteLength / 2);
    const dataInt16 = new Int16Array(data.buffer, data.byteOffset, sampleCount);
    const frameCount = Math.floor(dataInt16.length / numChannels);
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  },
  speakWithBrowserTTS(
    rawText: string,
    options?: { isFrench?: boolean; rate?: number; onEnd?: () => void }
  ): () => void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !rawText?.trim()) {
      options?.onEnd?.();
      return () => {};
    }
    try {
      window.speechSynthesis.cancel();
      const cleaned = rawText
        .replace(/\$\$[\s\S]*?\$\$/g, ' ')
        .replace(/\$[^$]*\$/g, ' ')
        .replace(/[#*_`>~]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 1000);
      if (!cleaned) {
        options?.onEnd?.();
        return () => {};
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const hasArabic = /[\u0600-\u06FF]/.test(cleaned);
      const targetLang = hasArabic && !options?.isFrench ? 'ar-MA' : 'fr-FR';
      utterance.lang = targetLang;
      utterance.rate = options?.rate ?? 1;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.toLowerCase())) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.split('-')[0]));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      if (options?.onEnd) {
        utterance.onend = () => options.onEnd?.();
        utterance.onerror = () => options.onEnd?.();
      }
      window.speechSynthesis.speak(utterance);
      return () => {
        try {
          utterance.onend = null;
          utterance.onerror = null;
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      };
    } catch {
      options?.onEnd?.();
      return () => {};
    }
  }
};

export class GroqService {
  private static isFrenchRequired(subject: string, isInternational: boolean): boolean {
    const frenchKeywords = ['français', 'french', 'الفرنسية', 'physique', 'svt', 'sciences de la vie', 'biof', 'chimie'];
    return isInternational || frenchKeywords.some(kw => subject.toLowerCase().includes(kw));
  }

  private static parseModelJson<T = any>(rawText: string): T {
    let cleaned = (rawText || '').trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    }
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
    return JSON.parse(cleaned) as T;
  }

  private static async postJson<T = any>(url: string, body: any): Promise<T> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 90000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const rawText = await res.text();
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      let parsed: any = null;

      if (rawText && (contentType.includes('application/json') || rawText.trim().startsWith('{') || rawText.trim().startsWith('['))) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = null;
        }
      }

      if (!res.ok) {
        throw new Error(
          parsed?.error ||
            (rawText.trim().startsWith('<')
              ? 'الخادم في طور الإقلاع أو مشغول مؤقتاً، يرجى إعادة المحاولة.'
              : `Request failed with status ${res.status}`)
        );
      }

      if (!parsed) {
        throw new Error('استجابة غير صالحة من الخادم، يرجى إعادة المحاولة.');
      }

      return parsed as T;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  static async fetchLocalExams(level: string, subject: string, isBIOF: boolean) {
    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt: `اقترح نماذج وهيكل امتحانات محلية وجهوية موحدة في المغرب لمادة "${subject}" مستوى "${level}" ${isBIOF ? '(BIOF - بالفرنسية)' : ''} مع توزيع النقط حسب الأطر المرجعية الرسمية للموسم الدراسي الحالي.`,
        temperature: 0.2,
      });
      return data.text || null;
    } catch (e) {
      return null;
    }
  }

  static async generateLessonSummary(level: string, subject: string, lessonTitle: string, isInternational: boolean = false) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const prompt = forceFrench
      ? `Tâche: Rédiger un résumé pédagogique clair, structuré et complet pour la leçon "${lessonTitle}" (${level} - ${subject}, Programme National Marocain).
Inclure:
1. Notions et définitions clés.
2. Axes principaux et formules/règles à retenir (en Markdown et LaTeX si besoin).
3. Synthèse finale prête pour la révision.
Répondez en FRANÇAIS académique.`
      : `المهمة: توليد ملخص بيداغوجي مركز وشامل لدرس "${lessonTitle}" للمستوى "${level}" في مادة "${subject}" وفق المنهاج المغربي الرسمي.
يجب أن يتضمن الملخص:
1. المفاهيم والمصطلحات الأساسية (تعاريف واضحة ومضبوطة).
2. المحاور والأفكار الرئيسية والقواعد الأساسية.
3. خلاصة جامعة مركزة (ما يجب ضبطه للفرض أو الامتحان).
الأسلوب: تربوي منظم وواضح للتلميذ والأستاذ. استخدم Markdown و LaTeX عند الحاجة.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt,
        temperature: 0.3,
      });
      return data.text || '';
    } catch (e) {
      return null;
    }
  }

  static async generateInteractiveLesson(level: string, subject: string, lessonTitle: string, isInternational: boolean = false): Promise<InteractiveLesson | null> {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    try {
      return await this.postJson<InteractiveLesson>('/api/groq/interactive-lesson', {
        level,
        subject,
        lessonTitle,
        isInternational: forceFrench,
      });
    } catch {
      return null;
    }
  }

  static async generateLessonExplanation(level: string, subject: string, lessonTitle: string, isInternational: boolean = false) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const prompt = forceFrench
      ? `Rédigez un cours pédagogique complet et professionnel en FRANÇAIS pour la leçon "${lessonTitle}" destinée aux élèves de "${level}" dans la matière "${subject}" (Programme National Marocain).
Sections obligatoires :
1. Objectifs du cours
2. Explication détaillée des notions clés avec expériences et exemples concrets
3. Résumé essentiel à retenir
4. Exercices d'application corrigés (2 exercices progressifs avec solution détaillée)
Utilisez le format Markdown et LaTeX ($...$) pour les formules sans jamais utiliser <br>. Répondez UNIQUEMENT en français.`
      : `اشرح درس "${lessonTitle}" للمستوى "${level}" مادة "${subject}" حسب المنهاج المغربي الرسمي.
الأقسام الإلزامية:
1. أهداف الدرس
2. شرح مفصل للمفاهيم مع التجارب والأمثلة التطبيقية
3. خلاصة مركزة
4. تمارين تطبيقية محلولة (تمرينان متدرجان مع التصحيح المفصل)
استخدم لغة تربوية رصينة وواضحة بصيغة Markdown و LaTeX ($...$) دون استعمال وسم <br>.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt,
      });
      return data.text || '';
    } catch (e) {
      return null;
    }
  }

  static async generateLessonPlan(level: string, subject: string, topic: string, isInternational: boolean = false) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const prompt = forceFrench
      ? `Générez une fiche pédagogique officielle (Lesson Plan) en FRANÇAIS selon les normes du Ministère de l'Éducation Nationale du Maroc pour la leçon "${topic}" (${level}, ${subject}). Format JSON.`
      : `المهمة: توليد جذاذة تربوية رسمية متكاملة باللغة العربية وفق التوجيهات التربوية للمنهاج المغربي لدرس "${topic}" (${level}، مادة ${subject}). Format JSON.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt,
        schemaType: 'LESSON_PLAN',
      });
      return this.parseModelJson(data.text || '{}');
    } catch (e) {
      return null;
    }
  }

  static async generateSpeech(_text: string): Promise<string | null> {
    return null;
  }

  static async generateImage(_prompt: string, _aspectRatio: "1:1" | "4:3" | "16:9" = "16:9"): Promise<string | null> {
    return null;
  }

  static async generateVideo(_prompt: string, onProgress: (msg: string) => void) {
    onProgress('استخدم مشغل الدروس التفاعلي كالفيديو داخل كل درس لعرض فوري وسريع.');
    return null;
  }

  static getCachedLesson(level: string, subject: string, title: string) {
    const key = `lesson_data_${level}_${subject}_${title}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  static saveLessonToCache(level: string, subject: string, title: string, content: string, imageUrl: string | null) {
    const key = `lesson_data_${level}_${subject}_${title}`;
    localStorage.setItem(key, JSON.stringify({ content, imageUrl, timestamp: Date.now() }));

    const savedList = localStorage.getItem('saved_lessons_index');
    const index = savedList ? JSON.parse(savedList) : [];
    const lessonId = `${level}-${subject}-${title}`;
    if (!index.includes(lessonId)) {
      index.push(lessonId);
      localStorage.setItem('saved_lessons_index', JSON.stringify(index));
    }
  }

  static isLessonSaved(level: string, subject: string, title: string): boolean {
    const savedList = localStorage.getItem('saved_lessons_index');
    if (!savedList) return false;
    const index = JSON.parse(savedList);
    return index.includes(`${level}-${subject}-${title}`);
  }

  static async generateExam(
    level: string,
    subject: string,
    topics: string,
    semester: string,
    examNumber: string,
    isStandardized: boolean = false,
    forceFrench?: boolean
  ): Promise<{ exam: any; error?: string }> {
    const isBIOF =
      typeof forceFrench === 'boolean'
        ? forceFrench
        : this.isFrenchRequired(subject, false);

    const examTypeLabel = isStandardized
      ? (isBIOF ? "Examen Local Normalisé (3AC)" : "الامتحان المحلي الموحد (الثالثة إعدادي)")
      : (isBIOF ? "Contrôle Continu" : "فرض محروس");

    const prompt = isBIOF
      ? `Task: Generate a clean, printable Moroccan ${examTypeLabel} N°${examNumber} (${semester}) in FRENCH for "${level}", subject: "${subject}".
Topics covered: ${topics}.
Formatting & Structure Rules:
- Align strictly with the Moroccan National Curriculum.
- Provide 3 to 4 well-structured exercises whose total score equals 20 points.
- For each exercise:
  - "points": numeric/short string only (e.g. "5" or "6").
  - "text": start directly with a short bold title if helpful (e.g. **Mouvement d'un mobile**), followed by the problem statement and numbered questions (1., 2., 3.) on separate lines. DO NOT write "Exercice 1" or point totals at the beginning of "text".
  - "correction": clear step-by-step pedagogical solution with point breakdown per question.
- NEVER use HTML tags such as <br>, <p>, or <div>. Use standard Markdown blank lines (\\n\\n) between paragraphs and before numbered questions.
- Wrap all math variables, vectors, equations, and units cleanly in $...$ or $$...$$ (e.g. $t_1 = 2\\text{ s}$, $\\vec{i}$). Never use \\( ... \\).
- Return ONLY valid JSON matching the schema.`
      : `المهمة: توليد ${examTypeLabel} رقم ${examNumber} (${semester}) مغربي احترافي ومتكامل باللغة العربية لمستوى "${level}" في مادة "${subject}".
الدروس المستهدفة: ${topics}.
قواعد التنسيق والبنية:
- الالتزام التام بالأطر المرجعية والمنهاج المغربي الرسمي.
- تقديم 3 إلى 4 تمارين متنوعة ومتدرجة الصعوبة يكون مجموع نقطها 20 نقطة.
- لكل تمرين:
  - "points": رقم النقطة فقط (مثل "5" أو "6").
  - "text": ابدأ مباشرة بعنوان مختصر إن لزم (مثل **عنوان التمرين**) ثم نص الوضعية والأسئلة المرقمة (1.، 2.، 3.) كل سؤال في سطر مستقل. لا تكتب عبارة "التمرين 1" أو مجموع النقط في بداية النص.
  - "correction": عناصر الإجابة والتصحيح المفصل مع توزيع النقط لكل سؤال.
- يمنع منعاً كلياً استعمال وسوم HTML مثل <br>. استعمل أسطر Markdown فارغة (\\n\\n) بين الفقرات وقبل كل سؤال مرقم.
- اكتب جميع الرموز والمعادلات الرياضية والعلمية داخل $...$ أو $$...$$ داخل سلاسل JSON صالحة.
- أرجع JSON صالحاً فقط.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt,
        schemaType: 'EXAM',
      });
      const text = data.text?.trim();
      if (!text) {
        return { exam: null, error: isBIOF ? 'Réponse vide du serveur.' : 'استجابة فارغة من الخادم.' };
      }
      const parsed = this.parseModelJson<any>(text);
      if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        return { exam: null, error: isBIOF ? 'Structure de contrôle invalide.' : 'بنية الفرض المولدة غير مكتملة، يرجى إعادة المحاولة.' };
      }
      return { exam: parsed };
    } catch (e: any) {
      const msg = e?.name === 'AbortError'
        ? (isBIOF ? 'Délai dépassé. Veuillez réessayer.' : 'انتهى وقت الانتظار، يرجى إعادة المحاولة.')
        : (e?.message || (isBIOF ? 'Erreur de génération.' : 'تعذر توليد الفرض، يرجى إعادة المحاولة.'));
      return { exam: null, error: msg };
    }
  }

  static async generateQuiz(
    level: string,
    subject: string,
    topics: string[],
    isInternational: boolean = false,
    numQuestions: number = 10,
    bilingualExplanation: boolean = true
  ) {
    const forceFrench = this.isFrenchRequired(subject, isInternational);
    const topicsStr = topics.join(', ');
    const explanationRule = bilingualExplanation
      ? `4. Provide a clear BILINGUAL pedagogical explanation in BOTH French and Arabic formatted exactly like:
"FR : [clear explanation in French]\\n\\nAR : [شرح واضح ومبسط بالعربية]"
Wrap formulas/symbols in $...$ (never use <br>).`
      : `4. Provide a clear pedagogical explanation for the correct answer in ${forceFrench ? 'FRENCH' : 'ARABIC'}, wrapping formulas in $...$.`;

    const prompt = `Task: Generate a high-quality educational quiz (Multiple Choice Questions) for Moroccan students.
Context: Level ${level}, Subject ${subject}.
Topics to cover: ${topicsStr}.
Requirements:
1. Provide EXACTLY ${numQuestions} questions.
2. Each question must have 4 options.
3. Ensure a mix of difficulty levels aligned with the Moroccan National Curriculum.
${explanationRule}
Question & Options Language: ${forceFrench ? 'FRENCH (BIOF style)' : 'ARABIC (Official Moroccan Curriculum style)'}.
Format: Return ONLY a valid JSON object matching the response schema.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt,
        schemaType: 'QUIZ',
      });
      return this.parseModelJson(data.text || '{}');
    } catch (e) {
      return null;
    }
  }

  static async generateMarketingContent(target: string, platform: string) {
    const prompt = `You are a world-class Moroccan Marketing & Sales Expert.
Task: Write a high-conversion sales copy for the app "Prof Maroc AI" created by "Mustapha Laaraari".
Target Audience: ${target}
Platform: ${platform}
Core Features to highlight: Complete built-in Moroccan curriculum database, Instant Golden Lesson Plans, Interactive Video-Style Lessons, AI Summaries, Automatic Exam Generation, Handwritten correction scanner, and Interactive Quizzes.
Language Style: If platform is WhatsApp/Facebook, use Moroccan Darija (Professional and warm). If LinkedIn, use Modern Standard Arabic or French.
Return only valid JSON.`;

    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt,
        schemaType: 'MARKETING',
      });
      return this.parseModelJson(data.text || '{}');
    } catch (e) {
      console.error('Marketing Gen Error:', e);
      return null;
    }
  }

  static async generateText(
    prompt: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
    systemInstruction?: string
  ): Promise<{ text: string; error?: string }> {
    try {
      return await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt,
        history,
        systemInstruction,
      });
    } catch (e: any) {
      return { text: '', error: e?.message || 'تعذر الاتصال بالخادم.' };
    }
  }

  static saveToLibrary(item: any) {
    const saved = localStorage.getItem('prof_maroc_library');
    const items = saved ? JSON.parse(saved) : [];
    const newItem = { ...item, id: Date.now().toString(), date: new Date().toLocaleDateString() };
    items.unshift(newItem);
    localStorage.setItem('prof_maroc_library', JSON.stringify(items));

    const token = localStorage.getItem('prof_maroc_token');
    if (token) {
      fetch('/api/library', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(item),
      }).catch(() => {});
    }
  }

  static getLibraryItems(): any[] {
    const saved = localStorage.getItem('prof_maroc_library');
    return saved ? JSON.parse(saved) : [];
  }

  static async syncLibraryFromServer(): Promise<any[]> {
    const token = localStorage.getItem('prof_maroc_token');
    if (!token) return this.getLibraryItems();
    try {
      const res = await fetch('/api/library', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return this.getLibraryItems();
      const data = await res.json();
      if (Array.isArray(data?.items)) {
        localStorage.setItem('prof_maroc_library', JSON.stringify(data.items));
        return data.items;
      }
    } catch {
      // fallback to localStorage
    }
    return this.getLibraryItems();
  }

  static removeLibraryItem(id: string) {
    const items = this.getLibraryItems().filter((item: any) => item.id !== id);
    localStorage.setItem('prof_maroc_library', JSON.stringify(items));
    const token = localStorage.getItem('prof_maroc_token');
    if (token) {
      fetch(`/api/library/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    return items;
  }

  static async analyzeAnswerSheet(image: string, context: string) {
    try {
      const data = await this.postJson<{ text: string }>('/api/groq/vision', {
        images: [image],
        prompt: `أنت أستاذ مغربي خبير في التصحيح البيداغوجي. صحح ورقة التلميذ التالية بدقة مع إعطاء النقطة والملاحظات التربوية. السياق: ${context}`,
      });
      return data.text || '';
    } catch (e) {
      return 'Error';
    }
  }

  static async analyzeDualImages(arImage: string, frImage: string) {
    try {
      const data = await this.postJson<{ text: string }>('/api/groq/vision', {
        images: [arImage, frImage],
        prompt: 'قارن وحلل هاتين الوثيقتين البيداغوجيتين (العربية والفرنسية) بدقة، واستخرج أوجه التشابه والمصطلحات المقابلة.',
      });
      return data.text || '';
    } catch (e) {
      return 'Error';
    }
  }

  static async generateParentReport(studentName: string, subject: string, performance: string) {
    try {
      const data = await this.postJson<{ text: string }>('/api/groq/generate', {
        prompt: `اكتب تقريراً تربوياً احترافياً ومهذباً لولي أمر التلميذ "${studentName}" في مادة "${subject}" بناءً على الملاحظات التالية: ${performance}`,
      });
      return data.text || '';
    } catch (e) {
      return '';
    }
  }
}
