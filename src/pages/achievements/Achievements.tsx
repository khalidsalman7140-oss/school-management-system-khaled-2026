import React, { useState } from 'react';
import { DEVELOPER } from '@/constants';

const Achievements: React.FC = () => {
  const [copied, setCopied] = useState('');

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const skills = [
    { name: 'الذكاء الاصطناعي', icon: '🤖', level: 95 },
    { name: 'تطوير الويب', icon: '💻', level: 92 },
    { name: 'React / TypeScript', icon: '⚛️', level: 90 },
    { name: 'قواعد البيانات', icon: '🗄️', level: 87 },
    { name: 'تصميم UI/UX', icon: '🎨', level: 85 },
    { name: 'PWA & Mobile', icon: '📱', level: 82 },
  ];

  const achievements = [
    { title: 'نظام إدارة مدرسة الإخلاص الذكي', desc: 'نظام PWA متكامل لإدارة المدارس بالذكاء الاصطناعي وقاعدة بيانات حقيقية', year: '2025', icon: '🏫' },
    { title: 'مشروع الأسطورة', desc: 'منصة ذكاء اصطناعي متقدمة متعددة الوظائف والخدمات', year: '2024', icon: '⚡' },
    { title: 'أنظمة إدارة متعددة', desc: 'تصميم وتطوير أنظمة إدارية لجهات ومؤسسات متعددة', year: '2024', icon: '🏆' },
    { title: 'منصة اليمن الرقمي', desc: 'منصة رقمية شاملة لتحويل الخدمات اليمنية رقمياً', year: '2025', icon: '🇾🇪' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Profile */}
      <div className="rounded-2xl overflow-hidden relative" style={{ background: 'linear-gradient(135deg, #0f2744 0%, #1a3a5c 50%, #0a4d2a 100%)', minHeight: 280 }}>
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-amber-400 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full bg-green-400 blur-3xl" />
        </div>
        <div className="relative p-8 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-shrink-0">
            <div className="w-44 h-44 rounded-2xl overflow-hidden border-4 border-amber-400 shadow-2xl shadow-amber-400/20">
              <img
                src="https://cdn-ai.onspace.ai/onspace/project/uploads/NAnKS3V46r9H4hYmoBnvyz/IMG-20241204-WA0031.jpg"
                alt="خالد سلمان"
                className="w-full h-full object-cover"
                onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=Khalid+Salman&background=f59e0b&color=0f2744&size=176&bold=true`; }}
              />
            </div>
          </div>
          <div className="text-center md:text-right flex-1">
            <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 px-4 py-1.5 rounded-full text-sm font-semibold mb-3">
              🌟 متخصص ذكاء اصطناعي | مطور ومبرمج شغوف
            </div>
            <h1 className="text-4xl font-black text-white mb-2">{DEVELOPER.name}</h1>
            <p className="text-blue-200 text-lg mb-4 max-w-lg">
              مطور ومبرمج شغوف بتقنيات الذكاء الاصطناعي وبناء الأنظمة الذكية التي تخدم المجتمع اليمني والعربي
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <a href={`tel:${DEVELOPER.phone}`} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-sm transition-all border border-white/20">
                📞 {DEVELOPER.phone}
              </a>
              <a href={`mailto:${DEVELOPER.email}`} className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-[#0f2744] px-4 py-2 rounded-xl text-sm font-semibold transition-all">
                ✉️ {DEVELOPER.email}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="school-card">
        <h2 className="text-xl font-bold text-[#0f2744] mb-4">👤 نبذة عني</h2>
        <div className="bg-gradient-to-l from-blue-50 to-green-50 rounded-xl p-5 border border-blue-100">
          <p className="text-gray-700 leading-8">
            أنا <strong className="text-[#0f2744]">خالد سلمان</strong>، متخصص في مجال الذكاء الاصطناعي ومطور ومبرمج يمني شغوف بالتكنولوجيا والابتكار الرقمي. أعمل على بناء حلول رقمية متطورة تخدم المجتمع اليمني والعربي، من أنظمة إدارة المدارس إلى منصات الذكاء الاصطناعي المتكاملة. لدي خبرة واسعة في تطوير تطبيقات الويب التقدمية (PWA)، وقواعد البيانات السحابية، وواجهات المستخدم الاحترافية. أسعى دائماً لتقديم حلول رقمية حقيقية تُحدث فرقاً ملموساً في حياة الناس.
          </p>
        </div>
      </div>

      {/* Skills */}
      <div className="school-card">
        <h2 className="text-xl font-bold text-[#0f2744] mb-5">💡 المهارات التقنية</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.map((skill, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-sm">{skill.icon} {skill.name}</span>
                <span className="text-sm font-bold text-[#0f2744]">{skill.level}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="h-3 rounded-full transition-all duration-1000"
                  style={{ width: `${skill.level}%`, background: 'linear-gradient(90deg, #0f2744 0%, #16a34a 100%)' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="school-card">
        <h2 className="text-xl font-bold text-[#0f2744] mb-5">🏆 الإنجازات والمشاريع</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((a, i) => (
            <div key={i} className="flex gap-4 p-4 bg-gradient-to-l from-gray-50 to-blue-50 rounded-xl border border-blue-100 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#0f2744] flex items-center justify-center text-2xl flex-shrink-0">{a.icon}</div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-[#0f2744] text-sm">{a.title}</p>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{a.year}</span>
                </div>
                <p className="text-xs text-gray-600">{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Projects Links */}
      <div className="school-card">
        <h2 className="text-xl font-bold text-[#0f2744] mb-5">🔗 روابط المشاريع الرسمية</h2>
        <div className="space-y-4">
          {/* Legend Project */}
          <div className="bg-gradient-to-l from-purple-700 to-blue-800 rounded-xl p-5 text-white">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🚀</span>
                <div>
                  <p className="font-bold text-lg">مشروع الأسطورة</p>
                  <p className="text-sm opacity-80">منصة رقمية متكاملة بأحدث التقنيات</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a
                  href={DEVELOPER.links.legend}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                >
                  🌐 زيارة الموقع
                </a>
                <button
                  onClick={() => handleCopy(DEVELOPER.links.legend, 'legend')}
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                >
                  {copied === 'legend' ? '✅ تم النسخ' : '📋 نسخ'}
                </button>
              </div>
            </div>
            <p className="mt-3 bg-black/20 rounded-lg px-3 py-2 text-xs font-mono break-all" dir="ltr">{DEVELOPER.links.legend}</p>
          </div>

          {/* Yemen Digital Platform */}
          <div className="bg-gradient-to-l from-green-700 to-[#0f2744] rounded-xl p-5 text-white">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🇾🇪</span>
                <div>
                  <p className="font-bold text-lg">منصة اليمن الرقمي</p>
                  <p className="text-sm opacity-80">المنصة الرسمية للخدمات اليمنية الرقمية</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a
                  href={DEVELOPER.links.yemenDigital}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                >
                  🌐 زيارة الموقع
                </a>
                <button
                  onClick={() => handleCopy(DEVELOPER.links.yemenDigital, 'yemen')}
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                >
                  {copied === 'yemen' ? '✅ تم النسخ' : '📋 نسخ'}
                </button>
              </div>
            </div>
            <p className="mt-3 bg-black/20 rounded-lg px-3 py-2 text-xs font-mono break-all" dir="ltr">{DEVELOPER.links.yemenDigital}</p>
          </div>
        </div>
      </div>

      {/* School Photo */}
      <div className="school-card">
        <h2 className="text-xl font-bold text-[#0f2744] mb-4">🏫 لوحة التحكم — مدرسة الإخلاص عزاب</h2>
        <div className="rounded-xl overflow-hidden border border-gray-200 shadow-md">
          <img
            src="https://cdn-ai.onspace.ai/onspace/project/uploads/kdfVhXC8JpoW5GnUbBbTju/1777552244255.jpg"
            alt="نظام إدارة مدرسة الإخلاص"
            className="w-full object-cover max-h-96"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <div className="p-4 bg-gradient-to-l from-blue-50 to-green-50">
            <p className="font-bold text-[#0f2744]">نظام إدارة مدرسة الإخلاص الذكي</p>
            <p className="text-sm text-gray-500 mt-1">
              تصميم وبرمجة: <strong className="text-[#0f2744]">خالد سلمان</strong> — متخصص ذكاء اصطناعي
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              قرية عزاب، مديرية قعطبة، محافظة الضالع، اليمن
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Achievements;
