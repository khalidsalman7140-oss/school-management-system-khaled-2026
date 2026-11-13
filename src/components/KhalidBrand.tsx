import React from 'react';
import { DEVELOPER } from '@/constants';

// ══════════════════════════════════════════════════════════════════
// 👑 KHALID SALMAN — Developer Brand Card
// Appears prominently in all pages
// ══════════════════════════════════════════════════════════════════

interface KhalidBrandProps {
  variant?: 'dark' | 'light' | 'minimal' | 'full';
  className?: string;
}

const KhalidBrand: React.FC<KhalidBrandProps> = ({ variant = 'dark', className = '' }) => {
  if (variant === 'minimal') {
    return (
      <div className={`flex items-center gap-2 text-xs ${className}`}>
        <span className="text-amber-400 font-bold">⚙️</span>
        <span className="text-gray-400">برمجة وتطوير:</span>
        <a href={DEVELOPER.links.legend} target="_blank" rel="noopener noreferrer"
          className="font-black text-amber-400 hover:text-amber-300 transition-colors">
          {DEVELOPER.name}
        </a>
        <span className="text-gray-500">|</span>
        <span className="text-blue-400 text-xs">{DEVELOPER.title}</span>
      </div>
    );
  }

  if (variant === 'light') {
    return (
      <div className={`bg-amber-50 border border-amber-200 rounded-2xl p-4 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#0f2744] flex items-center justify-center text-amber-400 font-black text-xl flex-shrink-0 shadow-md">خ</div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-[#0f2744] text-sm">{DEVELOPER.name}</p>
            <p className="text-amber-700 text-xs">{DEVELOPER.title}</p>
          </div>
          <div className="flex flex-col gap-1">
            <a href={`tel:${DEVELOPER.phone}`} className="text-xs text-[#0f2744] font-bold hover:text-amber-700">📞 {DEVELOPER.phone}</a>
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <a href={DEVELOPER.links.legend} target="_blank" rel="noopener noreferrer"
            className="flex-1 text-center bg-[#0f2744] text-amber-400 py-1.5 rounded-lg text-xs font-bold hover:bg-[#1a3a5c] transition-colors">
            🌐 منصة Legend
          </a>
          <a href={DEVELOPER.links.yemenDigital} target="_blank" rel="noopener noreferrer"
            className="flex-1 text-center bg-green-600 text-white py-1.5 rounded-lg text-xs font-bold hover:bg-green-700 transition-colors">
            🇾🇪 اليمن الرقمي
          </a>
        </div>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className={`relative overflow-hidden rounded-2xl shadow-xl ${className}`}
        style={{ background: 'linear-gradient(135deg, #0f2744 0%, #1a6b3c 100%)' }}>
        {/* Palestine flag solidarity strip */}
        <div className="absolute top-0 left-0 right-0 h-1 flex">
          <div className="flex-1 bg-black" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-green-600" />
          <div className="flex-1 bg-red-600" />
        </div>

        {/* Palestine solidarity banner */}
        <div className="bg-black/40 px-4 py-2 flex items-center gap-2 border-b border-white/10">
          <span className="text-xl">🇵🇸</span>
          <div>
            <p className="text-white text-xs font-black leading-tight">فلسطين إسلامية، قضيتنا وهويتنا</p>
            <p className="text-green-300 text-xs">عهداً علينا نستردها ✊</p>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-3xl shadow-lg flex-shrink-0">خ</div>
            <div>
              <p className="text-white font-black text-lg">{DEVELOPER.name}</p>
              <p className="text-amber-300 text-sm font-semibold">{DEVELOPER.title}</p>
              <p className="text-blue-300 text-xs mt-0.5">📞 {DEVELOPER.phone}</p>
            </div>
          </div>

          <p className="text-blue-200 text-xs leading-relaxed mb-4">
            متخصص في بناء الأنظمة التقنية الذكية والمنصات التعليمية الرقمية باستخدام أحدث تقنيات الذكاء الاصطناعي. مطور نظام إدارة مدرسة الإخلاص الذكي.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <a href={DEVELOPER.links.legend} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-amber-400 text-[#0f2744] py-2.5 rounded-xl text-xs font-black hover:bg-amber-300 transition-colors shadow-md">
              🌐 منصة Legend
            </a>
            <a href={DEVELOPER.links.yemenDigital} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-white/20 transition-colors">
              🇾🇪 اليمن الرقمي
            </a>
            <a href={`mailto:${DEVELOPER.email}`}
              className="col-span-2 flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-blue-300 py-2 rounded-xl text-xs hover:bg-white/20 transition-colors font-mono" dir="ltr">
              ✉️ {DEVELOPER.email}
            </a>
          </div>
        </div>
      </div>
    );
  }

  // dark (default)
  return (
    <div className={`bg-gradient-to-l from-[#0f2744] to-[#1a3a5c] border border-white/10 rounded-2xl p-4 ${className}`}>
      {/* Palestine solidarity */}
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
        <span className="text-lg">🇵🇸</span>
        <p className="text-green-300 text-xs font-bold">فلسطين إسلامية، قضيتنا وهويتنا.. عهداً علينا نستردها</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-xl flex-shrink-0">خ</div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-black text-sm">{DEVELOPER.name}</p>
          <p className="text-amber-400 text-xs">{DEVELOPER.title}</p>
        </div>
        <div className="flex gap-1.5">
          <a href={DEVELOPER.links.legend} target="_blank" rel="noopener noreferrer"
            className="text-xs bg-amber-400 text-[#0f2744] px-2.5 py-1.5 rounded-lg font-bold hover:bg-amber-300 transition-colors">
            🌐
          </a>
          <a href={DEVELOPER.links.yemenDigital} target="_blank" rel="noopener noreferrer"
            className="text-xs bg-white/10 border border-white/20 text-white px-2.5 py-1.5 rounded-lg hover:bg-white/20 transition-colors">
            🇾🇪
          </a>
        </div>
      </div>
    </div>
  );
};

export default KhalidBrand;
