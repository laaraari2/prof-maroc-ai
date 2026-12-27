
import React, { useState, useRef, useEffect } from 'react';
import { GroqService } from '../services/groqService';
import { Message, AIModel, Language } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Link as LinkIcon,
  Bot, 
  User, 
  Sparkles, 
  Loader2,
  Search,
  Trash2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface ChatInterfaceProps {
  activeModel?: AIModel;
  lang?: Language;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ activeModel, lang = 'ar' }) => {
  const isRTL = lang === 'ar';
  const storageKey = `prof_maroc_chat_${activeModel?.id || 'default'}`;
  const getWelcomeMessage = (): Message => ({
    id: 'welcome',
    role: 'model',
    content: activeModel
      ? isRTL
        ? `مرحباً بك! أنا ${activeModel.name}. كيف يمكنني مساعدتك في تخصصي اليوم؟`
        : `Bonjour ! Je suis ${activeModel.name}. Comment puis-je vous aider aujourd'hui ?`
      : isRTL
        ? 'مرحباً بك! أنا مساعدك الذكي المدعوم بـ LAARAARI_AI. كيف يمكنني مساعدتك اليوم؟'
        : 'Bonjour ! Je suis votre assistant pédagogique IA. Comment puis-je vous aider ?',
    timestamp: Date.now(),
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [getWelcomeMessage()];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load saved chat when model changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setMessages([getWelcomeMessage()]);
  }, [activeModel?.id]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, storageKey]);

  const clearChat = () => {
    const fresh = [getWelcomeMessage()];
    setMessages(fresh);
    localStorage.setItem(storageKey, JSON.stringify(fresh));
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history: Array<{ role: 'user' | 'assistant'; content: string }> = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      }));
      
      const response = await GroqService.generateText(
        input, 
        history, 
        activeModel?.systemInstruction
      );
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text || response.error || (isRTL ? "عذراً، لم أتمكن من توليد استجابة حالياً." : "Désolé, aucune réponse générée."),
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "واجهت خطأ في الاتصال. يرجى التحقق من الاتصال بالإنترنت والمحاولة لاحقاً.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full relative bg-slate-950" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Model Indicator Header */}
      <div className="px-8 py-4 bg-slate-900/50 border-b border-white/5 flex items-center justify-between no-print z-10 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl ${activeModel?.color || 'bg-indigo-600'} flex items-center justify-center text-white shadow-lg shadow-indigo-600/20`}>
            {activeModel ? <Sparkles size={24} /> : <Bot size={24} />}
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">
              {isRTL ? 'النموذج النشط' : 'Modèle actif'}
            </p>
            <h2 className="text-lg font-black text-white">{activeModel?.name || "LAARAARI AI"}</h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearChat}
            title={isRTL ? 'مسح المحادثة' : 'Effacer la discussion'}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Trash2 size={14} />
            <span className="hidden sm:inline">{isRTL ? 'محادثة جديدة' : 'Nouveau'}</span>
          </button>
          <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">
              {isRTL ? 'متصل' : 'En ligne'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar pb-40" ref={scrollRef}>
        <div className="max-w-4xl mx-auto space-y-8">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div 
                key={m.id} 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex gap-4 ${m.role === 'user' ? 'flex-row' : 'flex-row-reverse'}`}
              >
                <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center shadow-lg ${
                  m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {m.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                
                <div className={`max-w-[85%] space-y-2`}>
                  <div className={`rounded-3xl px-6 py-4 shadow-xl ${
                    m.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-slate-900 border border-white/5 text-slate-200 rounded-tl-none'
                  }`}>
                    <div className="markdown-body prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-slate-950 prose-pre:border prose-pre:border-white/5">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {m.content}
                      </ReactMarkdown>
                    </div>
                    
                    {m.groundingUrls && (
                      <div className="mt-6 pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2 mb-3">
                          <Search size={14} className="text-indigo-400" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">المصادر المستخدمة</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {m.groundingUrls.map((url, i) => (
                            <a 
                              key={i} 
                              href={url.uri} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-[10px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 px-3 py-1.5 rounded-lg border border-white/5 transition-all flex items-center gap-2"
                            >
                              <LinkIcon size={12} /> {url.title || 'رابط المرجع'}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <p className={`text-[10px] font-bold text-slate-600 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-row-reverse gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
                <Loader2 size={20} className="animate-spin" />
              </div>
              <div className="bg-slate-900 border border-white/5 rounded-3xl rounded-tl-none px-6 py-4">
                <div className="flex gap-1.5">
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pointer-events-none">
        <div className="max-w-4xl mx-auto pointer-events-auto">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-[32px] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex gap-4 p-3 bg-slate-900 border border-white/10 rounded-[28px] shadow-2xl items-center backdrop-blur-xl">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={activeModel ? `اسأل ${activeModel.name}...` : "اسأل LAARAARI_AI أي شيء..."}
                className="flex-1 bg-transparent border-none focus:ring-0 px-6 text-slate-100 placeholder:text-slate-500 font-bold text-lg text-right"
                dir="rtl"
              />
              <button
                onClick={handleSend}
                disabled={isLoading}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                  isLoading 
                  ? 'bg-slate-800 text-slate-600' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-500 active:scale-95 shadow-xl shadow-indigo-600/40'
                }`}
              >
                {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} className="rotate-180" />}
              </button>
            </div>
          </div>
          <p className="text-center text-[10px] font-bold text-slate-600 mt-4 uppercase tracking-[0.2em]">
            تم التطوير بواسطة لعرعري مصطفى | مدعوم بـ Groq
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;

