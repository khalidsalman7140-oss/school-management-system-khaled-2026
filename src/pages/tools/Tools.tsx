import React, { useState } from 'react';
import { toast } from 'sonner';

const Tools: React.FC = () => {
  const [shareUrl] = useState(window.location.origin);
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('تم نسخ الرابط!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClearCache = () => {
    if (window.confirm('هل تريد مسح الكاش المحلي؟ لن يُحذف أي بيانات من قاعدة البيانات.')) {
      // Clear service worker cache
      if ('caches' in window) {
        caches.keys().then(names => names.forEach(name => caches.delete(name)));
      }
      toast.success('تم مسح الكاش بنجاح');
    }
  };

  const handleReload = () => window.location.reload();

  return (
    <div>
      <div className="page-title">🛠️ أدوات النظام</div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Share Link */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">🔗 رابط الموقع — مشاركة</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">انشر هذا الرابط للوصول إلى نظام مدرسة الإخلاص من أي مكان في العالم:</p>
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
            <span className="flex-1 font-mono text-sm text-blue-700 break-all" dir="ltr">{shareUrl}</span>
            <button
              onClick={() => handleCopy(shareUrl)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${copied ? 'bg-green-600 text-white' : 'bg-[#0f2744] text-white hover:bg-[#1a3a5c]'}`}
            >
              {copied ? '✅ نُسخ' : '📋 نسخ'}
            </button>
          </div>
          <div className="mt-4 flex gap-2">
            <a href={shareUrl} target="_blank" rel="noopener noreferrer"
              className="flex-1 py-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm font-semibold text-center hover:bg-blue-100 transition-colors">
              🌐 فتح الموقع
            </a>
            <button onClick={() => handleCopy(`للوصول لنظام مدرسة الإخلاص عزاب الذكي:\n${shareUrl}`)}
              className="flex-1 py-2 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm font-semibold hover:bg-green-100 transition-colors">
              📤 مشاركة
            </button>
          </div>
        </div>

        {/* PWA Install */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">📱 تثبيت التطبيق PWA</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">يمكنك تثبيت النظام كتطبيق على أي جهاز:</p>
          <div className="space-y-3">
            {[
              { title: 'الحاسوب (Chrome/Edge)', steps: 'افتح الموقع → انقر أيقونة التثبيت ➕ في شريط العنوان' },
              { title: 'الجوال Android', steps: 'افتح Chrome → القائمة ⋮ → "إضافة إلى الشاشة الرئيسية"' },
              { title: 'iPhone/iPad', steps: 'افتح Safari → زر المشاركة ⬆️ → "إضافة إلى الشاشة الرئيسية"' },
            ].map((item, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <p className="font-semibold text-[#0f2744] text-sm mb-1">📌 {item.title}</p>
                <p className="text-xs text-gray-500">{item.steps}</p>
              </div>
            ))}
          </div>
        </div>

        {/* System Tools */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">⚙️ أدوات الصيانة</h3>
          </div>
          <div className="space-y-3">
            <button onClick={handleClearCache}
              className="w-full flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors text-amber-800">
              <span className="text-2xl">🗑️</span>
              <div className="text-right">
                <p className="font-semibold text-sm">مسح الكاش</p>
                <p className="text-xs opacity-70">مسح بيانات التخزين المؤقت</p>
              </div>
            </button>
            <button onClick={handleReload}
              className="w-full flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors text-blue-800">
              <span className="text-2xl">🔄</span>
              <div className="text-right">
                <p className="font-semibold text-sm">إعادة تحميل النظام</p>
                <p className="text-xs opacity-70">تحديث الصفحة بالكامل</p>
              </div>
            </button>
          </div>
        </div>

        {/* System Info */}
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">ℹ️ معلومات النظام</h3>
          </div>
          <div className="space-y-2 text-sm">
            {[
              { label: 'اسم النظام', value: 'نظام إدارة مدرسة الإخلاص الذكي' },
              { label: 'الإصدار', value: 'v2.0.0 PWA' },
              { label: 'قاعدة البيانات', value: 'OnSpace Cloud (PostgreSQL)' },
              { label: 'المطور', value: 'خالد سلمان' },
              { label: 'البريد', value: 'khalidsalman7140@gmail.com' },
              { label: 'الهاتف', value: '783701365' },
            ].map(item => (
              <div key={item.label} className="flex justify-between items-center p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                <span className="text-gray-500">{item.label}:</span>
                <span className="font-semibold text-[#0f2744]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tools;
