import React, { useState, useEffect } from 'react';
import { SCHOOL_FULL_NAME, SCHOOL_FULL_ADDRESS, DEVELOPER, SCHOOL_LOCATION } from '@/constants';

// ══════════════════════════════════════════════════════════════════
// 🏫 SCHOOL LANDING PAGE — Public facing homepage
// Shows beautiful school information before login
// ══════════════════════════════════════════════════════════════════

const HomePage: React.FC = () => {
  const [pwaReady, setPwaReady] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    // Check if PWA prompt is available
    const checkPwa = () => {
      if (window.__pwaPrompt) setPwaReady(true);
    };
    checkPwa();
    window.addEventListener('pwa-installable', checkPwa);
    window.addEventListener('appinstalled', () => { setInstalled(true); setPwaReady(false); });

    // Scroll spy
    const handleScroll = () => {
      const sections = ['home', 'features', 'portal', 'contact'];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom > 100) { setActiveSection(id); break; }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('pwa-installable', checkPwa);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleInstall = async () => {
    if (window.__pwaPrompt) {
      window.__pwaPrompt.prompt();
      const { outcome } = await window.__pwaPrompt.userChoice;
      if (outcome === 'accepted') setInstalled(true);
    }
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    { icon: '👤', title: 'إدارة الطلاب', desc: 'تسجيل كامل للطلاب مع أرقام أكاديمية تلقائية وصور شخصية وملفات شاملة', color: 'from-blue-600 to-blue-800' },
    { icon: '📊', title: 'النتائج والدرجات', desc: 'إدخال درجات المواد الدراسية وحساب المعدلات وإصدار شهادات احترافية', color: 'from-green-600 to-green-800' },
    { icon: '💰', title: 'الرسوم المالية', desc: 'إدارة فواتير الرسوم الدراسية ومتابعة المدفوعات والحسابات المالية', color: 'from-amber-600 to-amber-800' },
    { icon: '🕒', title: 'الحضور والغياب', desc: 'تسجيل يومي لحضور وغياب الطلاب مع إحصاءات مفصلة لكل صف', color: 'from-purple-600 to-purple-800' },
    { icon: '📚', title: 'المكتبة المدرسية', desc: 'إدارة الكتب والمراجع وسجلات الإعارة ومتابعة المرتجعات', color: 'from-red-600 to-red-800' },
    { icon: '🎓', title: 'الشهادات الرسمية', desc: 'إصدار شهادات مطابقة للمعايير اليمنية بختم المدرسة وتوقيعات الإدارة', color: 'from-teal-600 to-teal-800' },
    { icon: '📱', title: 'تطبيق PWA', desc: 'قابل للتثبيت على الجوال والحاسوب مباشرة من المتصفح بدون متجر', color: 'from-indigo-600 to-indigo-800' },
    { icon: '🔒', title: 'أمان متعدد الطبقات', desc: 'نظام مصادقة متعدد العوامل لحماية بيانات الطلاب والمدرسة', color: 'from-gray-600 to-gray-800' },
  ];

  const portalFeatures = [
    { icon: '📊', text: 'عرض الدرجات والنتائج' },
    { icon: '💰', text: 'متابعة الرسوم المالية' },
    { icon: '🕒', text: 'سجل الحضور والغياب' },
    { icon: '🎓', text: 'استخراج الشهادات' },
    { icon: '📝', text: 'تقديم الطلبات والشكاوى' },
    { icon: '🔗', text: 'رابط شخصي لكل طالب' },
  ];

  const stats = [
    { value: '12', label: 'صفاً دراسياً', icon: '🎓' },
    { value: '+30', label: 'طالب مسجل', icon: '👥' },
    { value: '8+', label: 'مادة دراسية', icon: '📚' },
    { value: '24/7', label: 'إتاحة مستمرة', icon: '⚡' },
  ];

  return (
    <div className="min-h-screen bg-[#0a1528]" dir="rtl">

      {/* ═══ NAVIGATION ═══ */}
      <nav className="fixed top-0 w-full z-50 bg-[#0f2744]/95 backdrop-blur-md border-b border-white/10 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-xl shadow-lg">إ</div>
            <div className="hidden sm:block">
              <p className="text-white font-black text-sm leading-tight">{SCHOOL_FULL_NAME}</p>
              <p className="text-blue-400 text-xs">قعطبة • الضالع • اليمن 🇾🇪</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {[
              { id: 'home', label: 'الرئيسية' },
              { id: 'features', label: 'الخدمات' },
              { id: 'portal', label: 'بوابة الطلاب' },
              { id: 'contact', label: 'تواصل معنا' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeSection === item.id
                    ? 'bg-amber-400 text-[#0f2744]'
                    : 'text-blue-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {pwaReady && !installed && (
              <button
                onClick={handleInstall}
                className="hidden sm:flex items-center gap-2 bg-green-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-green-400 transition-colors animate-pulse"
              >
                📲 تثبيت التطبيق
              </button>
            )}
            <a
              href="/student"
              className="bg-white/10 border border-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-white/20 transition-colors"
            >
              🎓 الطلاب
            </a>
            <a
              href="/login"
              className="bg-amber-400 text-[#0f2744] px-4 py-1.5 rounded-lg text-xs font-black hover:bg-amber-300 transition-colors shadow-lg"
            >
              👑 الإدارة
            </a>
          </div>
        </div>
      </nav>

      {/* ═══ HERO SECTION ═══ */}
      <section id="home" className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src="/school-hero.jpg"
            alt="مدرسة الإخلاص"
            className="w-full h-full object-cover"
            onError={e => {
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&q=80&fit=crop';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#0a1528] via-[#0a1528]/80 to-[#0a1528]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1528] via-transparent to-transparent" />
        </div>

        {/* Decorative blobs */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 md:px-8 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <div>
            <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              🇾🇲 الجمهورية اليمنية — محافظة الضالع — مديرية قعطبة
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
              <span className="text-amber-400">{SCHOOL_FULL_NAME}</span>
            </h1>
            <h2 className="text-xl md:text-2xl text-blue-200 font-bold mb-3">
              نظام الإدارة المدرسي الذكي
            </h2>
            <p className="text-blue-300 text-base md:text-lg mb-8 max-w-xl leading-relaxed">
              منظومة إدارية متكاملة ورقمية تشمل إدارة الطلاب والدرجات والرسوم والحضور والمكتبة وإصدار الشهادات الرسمية المطابقة للمعايير اليمنية
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              <a
                href="/student"
                className="flex items-center gap-2 bg-amber-400 text-[#0f2744] px-6 py-3 rounded-xl font-black text-base hover:bg-amber-300 transition-all shadow-lg shadow-amber-400/30 hover:scale-105"
              >
                🎓 بوابة الطلاب
              </a>
              <a
                href="/login"
                className="flex items-center gap-2 bg-white/10 border border-white/30 text-white px-6 py-3 rounded-xl font-bold text-base hover:bg-white/20 transition-all"
              >
                👑 دخول الإدارة
              </a>
              {pwaReady && !installed && (
                <button
                  onClick={handleInstall}
                  className="flex items-center gap-2 bg-green-500/20 border border-green-500/40 text-green-300 px-6 py-3 rounded-xl font-bold text-base hover:bg-green-500/30 transition-all"
                >
                  📲 تثبيت التطبيق
                </button>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stats.map((s, i) => (
                <div key={i} className="bg-white/10 border border-white/20 rounded-xl p-4 text-center backdrop-blur-sm">
                  <div className="text-xl mb-1">{s.icon}</div>
                  <p className="text-2xl font-black text-amber-400">{s.value}</p>
                  <p className="text-xs text-blue-300">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* School Card */}
          <div className="hidden lg:block">
            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 backdrop-blur-sm shadow-2xl">
              {/* Yemen Flag */}
              <div className="flex justify-center mb-6">
                <div className="w-20 h-14 flex flex-col overflow-hidden rounded-lg border-2 border-white/30 shadow-lg">
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-white flex items-center justify-center">
                    <span className="text-green-700 font-black text-xl">★</span>
                  </div>
                  <div className="flex-1 bg-black" />
                </div>
              </div>
              <h3 className="text-center text-2xl font-black text-white mb-1">{SCHOOL_FULL_NAME}</h3>
              <p className="text-center text-blue-300 text-sm mb-6">{SCHOOL_FULL_ADDRESS}</p>

              <div className="space-y-3">
                {[
                  { icon: '📍', label: 'المحافظة', value: SCHOOL_LOCATION.governorate },
                  { icon: '🏛️', label: 'المديرية', value: SCHOOL_LOCATION.directorate },
                  { icon: '🌿', label: 'الناحية', value: SCHOOL_LOCATION.nahiya },
                  { icon: '🏘️', label: 'القرية', value: SCHOOL_LOCATION.village },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between bg-white/10 rounded-xl px-4 py-2.5">
                    <span className="text-blue-300 text-sm flex items-center gap-2">
                      <span>{item.icon}</span> {item.label}
                    </span>
                    <span className="text-amber-400 font-bold text-sm">{item.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 bg-amber-400/20 border border-amber-400/40 rounded-xl p-4 text-center">
                <p className="text-amber-300 text-xs font-semibold mb-1">📞 للتواصل</p>
                <p className="text-white font-bold">+967 {DEVELOPER.phone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <button onClick={() => scrollTo('features')} className="text-blue-300 hover:text-amber-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </section>

      {/* ═══ FEATURES SECTION ═══ */}
      <section id="features" className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1528] via-[#0d1f3c] to-[#0a1528]" />
        <div className="relative max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 text-blue-300 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              ⚡ خدمات النظام
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">منظومة خدمات متكاملة</h2>
            <p className="text-blue-300 max-w-xl mx-auto">كل ما تحتاجه في إدارة المدرسة في مكان واحد</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="group bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all hover:border-white/20 hover:scale-105 cursor-default"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="text-white font-black text-base mb-2">{f.title}</h3>
                <p className="text-blue-300 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ STUDENT PORTAL SECTION ═══ */}
      <section id="portal" className="py-20 relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0f2744 0%, #1a3a5c 50%, #0d3320 100%)' }} />
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-400/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 px-4 py-2 rounded-full text-sm font-semibold mb-5">
                🎓 بوابة الطلاب الإلكترونية
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">حساب خاص لكل طالب</h2>
              <p className="text-blue-200 text-lg mb-6 leading-relaxed">
                لكل طالب رقم أكاديمي خاص يُمكّنه من الوصول لجميع بياناته الدراسية من أي مكان وأي وقت
              </p>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {portalFeatures.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 bg-white/10 border border-white/20 rounded-xl p-3">
                    <span className="text-xl">{f.icon}</span>
                    <span className="text-white text-sm font-semibold">{f.text}</span>
                  </div>
                ))}
              </div>
              <a
                href="/student"
                className="inline-flex items-center gap-3 bg-amber-400 text-[#0f2744] px-8 py-4 rounded-xl font-black text-lg hover:bg-amber-300 transition-all shadow-lg shadow-amber-400/30 hover:scale-105"
              >
                🚀 دخول بوابة الطلاب
              </a>
            </div>

            {/* Portal Preview Card */}
            <div className="bg-white/10 border border-white/20 rounded-3xl p-6 backdrop-blur-sm shadow-2xl">
              <div className="bg-[#0f2744] rounded-2xl p-4 mb-4 text-center">
                <p className="text-amber-400 font-black text-sm">🎓 بوابة الطالب</p>
                <p className="text-blue-300 text-xs mt-1">أدخل رقمك الأكاديمي</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 mb-3 text-center border border-white/10">
                <p className="text-blue-300 text-xs mb-2">الرقم الأكاديمي</p>
                <p className="text-amber-400 font-black text-3xl tracking-widest font-mono">IKH2501</p>
              </div>
              <div className="space-y-2">
                {[
                  { icon: '✅', label: 'الحضور', value: '28 يوم حاضر', color: 'text-green-400' },
                  { icon: '📊', label: 'المعدل العام', value: '82.5 / 100', color: 'text-amber-400' },
                  { icon: '💰', label: 'الرسوم', value: '12,000 ريال', color: 'text-blue-400' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between bg-white/10 rounded-lg px-3 py-2">
                    <span className="text-white text-xs flex items-center gap-2">
                      <span>{item.icon}</span> {item.label}
                    </span>
                    <span className={`font-bold text-xs ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-amber-400 rounded-xl p-3 text-center text-[#0f2744] font-black text-sm hover:bg-amber-300 transition-colors cursor-pointer">
                🚀 دخول الحساب
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CONTACT SECTION ═══ */}
      <section id="contact" className="py-20 bg-[#0f2744]">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-white mb-3">📞 تواصل معنا</h2>
            <p className="text-blue-300">نحن هنا لخدمتكم في أي وقت</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/10 border border-white/20 rounded-2xl p-6 text-center hover:bg-white/15 transition-all">
              <div className="text-4xl mb-4">📍</div>
              <h3 className="text-white font-black mb-2">الموقع</h3>
              <p className="text-blue-300 text-sm leading-relaxed">{SCHOOL_FULL_ADDRESS}</p>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-2xl p-6 text-center hover:bg-white/15 transition-all">
              <div className="text-4xl mb-4">📞</div>
              <h3 className="text-white font-black mb-2">التواصل</h3>
              <p className="text-blue-300 text-sm">المطور والمبرمج</p>
              <p className="text-amber-400 font-bold text-lg mt-1">+967 {DEVELOPER.phone}</p>
              <p className="text-blue-400 text-xs mt-1">{DEVELOPER.email}</p>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-2xl p-6 text-center hover:bg-white/15 transition-all">
              <div className="text-4xl mb-4">⏰</div>
              <h3 className="text-white font-black mb-2">أوقات الدوام</h3>
              <p className="text-blue-300 text-sm">الأحد — الخميس</p>
              <p className="text-amber-400 font-bold">7:30 صباحاً — 1:30 ظهراً</p>
            </div>
          </div>

          {/* Developer Credit */}
          <div className="mt-12 text-center bg-white/5 border border-white/10 rounded-2xl p-6">
            <p className="text-blue-300 text-sm mb-2">تصميم وبرمجة وتطوير النظام</p>
            <p className="text-2xl font-black text-amber-400 mb-1">{DEVELOPER.name}</p>
            <p className="text-blue-300 text-sm mb-3">{DEVELOPER.title}</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <a
                href={DEVELOPER.links.legend}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-400/20 border border-amber-400/40 text-amber-300 px-4 py-2 rounded-lg text-xs font-semibold hover:bg-amber-400/30 transition-colors"
              >
                🌐 منصة Legend
              </a>
              <a
                href={DEVELOPER.links.yemenDigital}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-400/20 border border-green-400/40 text-green-300 px-4 py-2 rounded-lg text-xs font-semibold hover:bg-green-400/30 transition-colors"
              >
                🇾🇪 اليمن الرقمي
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a1528] border-t border-white/10 py-6 text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-sm">إ</div>
          <p className="text-white font-bold text-sm">{SCHOOL_FULL_NAME}</p>
          <span className="text-blue-400 text-xs">🇾🇪</span>
        </div>
        <p className="text-blue-500 text-xs">
          © {new Date().getFullYear()} — نظام الإدارة المدرسي الذكي | تطوير: {DEVELOPER.name}
        </p>
      </footer>

      {/* PWA Install Banner (mobile) */}
      {pwaReady && !installed && (
        <div className="fixed bottom-4 left-4 right-4 bg-[#0f2744] border border-amber-400/40 text-white p-4 rounded-2xl shadow-2xl z-50 flex items-center justify-between md:hidden">
          <div>
            <p className="font-bold text-sm">📲 تثبيت التطبيق</p>
            <p className="text-blue-300 text-xs">أضف النظام لشاشتك الرئيسية</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setPwaReady(false)} className="text-blue-400 text-xs px-3 py-1.5 rounded-lg hover:bg-white/10">لاحقاً</button>
            <button onClick={handleInstall} className="bg-amber-400 text-[#0f2744] font-bold px-4 py-1.5 rounded-lg text-xs hover:bg-amber-300">تثبيت</button>
          </div>
        </div>
      )}
    </div>
  );
};

// Extend window type for PWA
declare global {
  interface Window {
    __pwaPrompt: {
      prompt: () => void;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    } | null;
  }
}

export default HomePage;
