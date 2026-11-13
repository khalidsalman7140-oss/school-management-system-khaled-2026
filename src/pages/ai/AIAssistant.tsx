import React, { useState, useEffect, useRef } from 'react';
import { SCHOOL_FULL_NAME, SCHOOL_FULL_ADDRESS, ACADEMIC_YEARS } from '@/constants';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

// ══════════════════════════════════════════════════════════════════
// 🤖 AI ASSISTANT — School management AI using OnSpace AI
// ══════════════════════════════════════════════════════════════════

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SYSTEM_PROMPT = `أنت مساعد ذكي لـ "${SCHOOL_FULL_NAME}" في ${SCHOOL_FULL_ADDRESS}. أنت خبير في إدارة المدارس اليمنية وتتحدث العربية بطلاقة.

مهامك الرئيسية:
- الإجابة على أسئلة الإدارة المدرسية والتربوية
- تقديم نماذج لتقارير ومحاضر الاجتماعات
- مساعدة في صياغة المراسلات الرسمية
- تقديم نصائح تربوية وأكاديمية
- الإجابة على أسئلة القوانين واللوائح التعليمية اليمنية
- مساعدة في وضع الخطط الدراسية والتقارير
- الإجابة على أسئلة حول نظام إدارة المدرسة الذكي

تذكر: أنت تعمل لصالح مدرسة الإخلاص عزاب في محافظة الضالع، مديرية قعطبة، اليمن.
كن محترفاً، مفيداً، ودقيقاً في إجاباتك. استخدم العربية الفصحى البسيطة.`;

const QUICK_PROMPTS = [
  { icon: '📋', text: 'اكتب نموذج تقرير شهري للطلاب' },
  { icon: '📝', text: 'صغ رسالة لأولياء الأمور عن الاختبارات' },
  { icon: '🎓', text: 'كيف أحسن نتائج الطلاب الضعفاء؟' },
  { icon: '📊', text: 'نموذج جدول توزيع الدرجات' },
  { icon: '🏫', text: 'قواعد وتعليمات النظام المدرسي' },
  { icon: '📅', text: 'خطة تحضير الاختبار النهائي' },
  { icon: '💬', text: 'نموذج رسالة غياب طالب' },
  { icon: '🔍', text: 'كيف أستخدم النظام الذكي؟' },
];

const AIAssistant: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: `مرحباً بك أستاذ! 👋\n\nأنا مساعدك الذكي لـ **${SCHOOL_FULL_NAME}**.\n\nيمكنني مساعدتك في:\n- ✍️ كتابة التقارير والمراسلات الرسمية\n- 📚 الإجابة على الأسئلة التربوية\n- 📊 تقديم نماذج جداول الدرجات\n- 🎓 نصائح لتحسين أداء الطلاب\n- 📋 صياغة لوائح ومحاضر الاجتماعات\n\nكيف يمكنني مساعدتك اليوم؟`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const content = (text || input).trim();
    if (!content || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Build conversation history for API
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await supabase.functions.invoke('onspace-ai', {
        body: {
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...history,
            { role: 'user', content },
          ],
          max_tokens: 2000,
          temperature: 0.7,
        },
      });

      let aiContent = '';
      if (response.error) {
        // Fallback response
        aiContent = generateFallback(content);
      } else {
        aiContent = response.data?.choices?.[0]?.message?.content || generateFallback(content);
      }

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiContent,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateFallback(content),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // Smart offline fallback responses
  const generateFallback = (q: string): string => {
    const ql = q.toLowerCase();
    if (ql.includes('تقرير')) {
      return `📋 **نموذج تقرير شهري**\n\nالجمهورية اليمنية\n${SCHOOL_FULL_NAME}\n${SCHOOL_FULL_ADDRESS}\n\n**التقرير الشهري للعام الدراسي ${ACADEMIC_YEARS[0]}**\n\n**أولاً: الحضور والغياب**\n- عدد الطلاب الكلي: ...\n- متوسط نسبة الحضور: ...\n\n**ثانياً: النتائج الأكاديمية**\n- متوسط درجات الصف: ...\n- الطلاب المتفوقين: ...\n\n**ثالثاً: الملاحظات والتوصيات**\n- ...\n\n**التوقيع:**\nمدير المدرسة: ________________\nالتاريخ: ________________`;
    }
    if (ql.includes('رسالة') || ql.includes('خطاب')) {
      return `📝 **نموذج رسالة رسمية**\n\nالجمهورية اليمنية\n${SCHOOL_FULL_NAME}\n${SCHOOL_FULL_ADDRESS}\n\nالتاريخ: ___/___/____\n\nإلى / السيد/ ولي أمر الطالب: ___________\n\nتحية طيبة وبعد،\n\nيسرنا إعلامكم بأن نجلكم الطالب/ ___________ في الصف/ ___________ ...\n\nمع خالص التحية والتقدير،\n\nإدارة ${SCHOOL_FULL_NAME}`;
    }
    if (ql.includes('غياب')) {
      return `📋 **نموذج إشعار غياب**\n\nإلى ولي أمر الطالب: ___________\n\nنحيطكم علماً بأن نجلكم/ كريمتكم الطالب/ة: ___________\nالصف: ___________\nقد تغيب/ت بدون عذر لمدة ___ أيام خلال الفترة من ___ إلى ___\n\nنأمل منكم التواصل مع إدارة المدرسة لمعرفة السبب وتوفير عذر رسمي.\n\nإدارة ${SCHOOL_FULL_NAME}`;
    }
    return `شكراً على سؤالك! 🤖\n\nأنا مساعد ${SCHOOL_FULL_NAME} الذكي. يمكنني مساعدتك في:\n\n✅ كتابة التقارير والمراسلات الرسمية\n✅ الإجابة على الأسئلة التربوية\n✅ نصائح لإدارة المدرسة\n✅ صياغة اللوائح والقرارات\n\nهل تريد مساعدة في موضوع محدد؟ اكتب سؤالك وسأساعدك.`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{
      id: '0',
      role: 'assistant',
      content: `تم مسح المحادثة. كيف يمكنني مساعدتك؟ 😊`,
      timestamp: new Date(),
    }]);
  };

  const formatContent = (content: string) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div dir="rtl" className="flex flex-col h-[calc(100vh-180px)] min-h-[500px]">
      <div className="flex items-center justify-between mb-4">
        <div className="page-title mb-0 flex items-center gap-3">
          🤖 المساعد الذكي للمدرسة
          <span className="flex items-center gap-1.5 bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-semibold">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            متصل
          </span>
        </div>
        <button onClick={clearChat} className="btn-secondary text-xs">🗑️ محادثة جديدة</button>
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 scrollbar-hide">
        {QUICK_PROMPTS.map((p, i) => (
          <button
            key={i}
            onClick={() => sendMessage(p.text)}
            disabled={loading}
            className="flex items-center gap-1.5 whitespace-nowrap bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all flex-shrink-0 disabled:opacity-50"
          >
            <span>{p.icon}</span>
            <span>{p.text}</span>
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${
              msg.role === 'assistant'
                ? 'bg-gradient-to-br from-[#0f2744] to-[#1a6b3c] text-white'
                : 'bg-amber-400 text-[#0f2744] font-black'
            }`}>
              {msg.role === 'assistant' ? '🤖' : (user?.name?.charAt(0) || '👤')}
            </div>

            {/* Bubble */}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-[#0f2744] text-white rounded-tr-sm'
                : 'bg-gray-50 text-gray-800 border border-gray-100 rounded-tl-sm'
            }`}>
              <div
                className="text-sm leading-relaxed whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
              />
              <p className={`text-xs mt-2 ${msg.role === 'user' ? 'text-blue-300' : 'text-gray-400'}`}>
                {msg.timestamp.toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* Loading */}
        {loading && (
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f2744] to-[#1a6b3c] text-white flex items-center justify-center text-sm flex-shrink-0">🤖</div>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5 items-center">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="mt-3 bg-white border border-gray-200 rounded-2xl shadow-sm p-3 flex gap-3 items-end">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="اكتب سؤالك هنا... (Enter للإرسال، Shift+Enter لسطر جديد)"
          className="flex-1 resize-none outline-none text-sm text-gray-800 placeholder-gray-400 max-h-24 min-h-[44px] font-cairo leading-relaxed"
          rows={1}
          dir="rtl"
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="w-11 h-11 bg-[#0f2744] text-white rounded-xl flex items-center justify-center hover:bg-[#1a3a5c] transition-colors disabled:opacity-40 flex-shrink-0"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default AIAssistant;
