import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStatsDB, getStudentsDB, getFeesDB } from '@/lib/db';
import { formatCurrency, getTodayDisplay, getTodayDate } from '@/lib/utils';
import { SCHOOL_FULL_ADDRESS, ACADEMIC_YEARS, SCHOOL_FULL_NAME } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import KhalidBrand from '@/components/KhalidBrand';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalStudents: 0, maleStudents: 0, femaleStudents: 0, totalFees: 0, totalBooks: 0, presentToday: 0, totalInvoices: 0 });
  const [recentStudents, setRecentStudents] = useState<{ id: string; firstName: string; lastName: string; regNo: string; gradeId: string; profilePhoto?: string }[]>([]);
  const [recentFees, setRecentFees] = useState<{ id: string; date: string; year: string; total: number; studentName?: string }[]>([]);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [loading, setLoading] = useState(true);
  const [shareUrl] = useState(window.location.origin);
  const [postsCount, setPostsCount] = useState(0);
  const [subscribersCount, setSubscribersCount] = useState(0);
  const [communityCount, setCommunityCount] = useState(0);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [s, students, fees, reqRes, postsRes, subRes, commRes] = await Promise.all([
        getStatsDB(),
        getStudentsDB(),
        getFeesDB(),
        supabase.from('student_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('school_posts').select('id', { count: 'exact', head: true }),
        supabase.from('subscribers').select('id', { count: 'exact', head: true }),
        supabase.from('community_members').select('id', { count: 'exact', head: true }).eq('is_verified', true),
      ]);
      setStats(s);
      setRecentStudents(students.slice(0, 6) as typeof recentStudents);
      setRecentFees(fees.slice(0, 5) as typeof recentFees);
      setPendingRequests(reqRes.count || 0);
      setPostsCount(postsRes.count || 0);
      setSubscribersCount(subRes.count || 0);
      setCommunityCount(commRes.count || 0);
      setLoading(false);
    })();
  }, []);

  const statCards = [
    { label: 'إجمالي الطلاب', value: stats.totalStudents, icon: '👥', bg: 'from-[#0f2744] to-[#1a3a5c]', sub: `ذكور: ${stats.maleStudents} | إناث: ${stats.femaleStudents}`, path: '/students' },
    { label: 'الرسوم المحصّلة', value: formatCurrency(stats.totalFees), icon: '💰', bg: 'from-green-700 to-green-900', sub: `${stats.totalInvoices} فاتورة صادرة`, path: '/fees' },
    { label: 'حضور اليوم', value: stats.presentToday, icon: '🕒', bg: 'from-blue-600 to-blue-800', sub: getTodayDate(), path: '/attendance' },
    { label: 'الكتب بالمكتبة', value: stats.totalBooks, icon: '📚', bg: 'from-purple-700 to-purple-900', sub: 'كتاب مسجل', path: '/library' },
    { label: 'طلبات معلّقة', value: pendingRequests, icon: '📋', bg: pendingRequests > 0 ? 'from-red-600 to-red-800' : 'from-gray-600 to-gray-800', sub: 'طلبات وشكاوى', path: '/requests' },
    { label: 'المنشورات', value: postsCount, icon: '📢', bg: 'from-amber-600 to-amber-800', sub: 'منشور في الأخبار', path: '/news/admin' },
    { label: 'المشتركون', value: subscribersCount, icon: '🔔', bg: 'from-teal-600 to-teal-800', sub: 'مشترك في الأخبار', path: '/analytics' },
    { label: 'مجتمع اليمن', value: communityCount, icon: '🇾🇪', bg: 'from-emerald-700 to-emerald-900', sub: 'عضو نشط', path: '/community' },
  ];

  const quickLinks = [
    { label: 'إضافة طالب', icon: '➕', path: '/students/add', bg: 'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100' },
    { label: 'فاتورة رسوم', icon: '🧾', path: '/fees/add', bg: 'bg-green-50 border-green-200 text-green-800 hover:bg-green-100' },
    { label: 'إدخال درجات', icon: '📝', path: '/marks/add', bg: 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100' },
    { label: 'تسجيل حضور', icon: '✅', path: '/attendance', bg: 'bg-purple-50 border-purple-200 text-purple-800 hover:bg-purple-100' },
    { label: 'إصدار شهادة', icon: '🎓', path: '/marks/certificate', bg: 'bg-red-50 border-red-200 text-red-800 hover:bg-red-100' },
    { label: 'استيراد طلاب', icon: '📂', path: '/students/import', bg: 'bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100' },
    { label: 'البحث السريع', icon: '🔍', path: '/search', bg: 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100' },
    { label: 'التقارير', icon: '📊', path: '/reports', bg: 'bg-orange-50 border-orange-200 text-orange-800 hover:bg-orange-100' },
    { label: 'الطلبات', icon: '📋', path: '/requests', bg: `${pendingRequests > 0 ? 'bg-red-50 border-red-300 text-red-800 hover:bg-red-100' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'}` },
    { label: 'المجتمع', icon: '🇾🇪', path: '/community', bg: 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100' },
    { label: 'الأخبار', icon: '📰', path: '/news/admin', bg: 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100' },
    { label: 'الإعدادات', icon: '⚙️', path: '/settings', bg: 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100' },
  ];

  return (
    <div className="space-y-5" dir="rtl">
      {/* ── Palestine Solidarity Banner ── */}
      <div className="rounded-xl overflow-hidden relative shadow-md" style={{ background: 'linear-gradient(90deg, #000 0%, #006233 50%, #000 100%)' }}>
        <div className="flex items-center gap-4 px-5 py-3">
          <span className="text-3xl">🇵🇸</span>
          <div>
            <p className="text-white font-black text-base leading-tight">فلسطين إسلامية، قضيتنا وهويتنا</p>
            <p className="text-green-300 text-sm">عهداً علينا نستردها ✊ — مدرسة الإخلاص</p>
          </div>
          <div className="mr-auto flex gap-1">
            <div className="h-8 w-2 bg-black rounded" />
            <div className="h-8 w-2 bg-white rounded" />
            <div className="h-8 w-2 bg-green-600 rounded" />
            <div className="h-8 w-2 bg-red-600 rounded" />
          </div>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="rounded-2xl overflow-hidden relative shadow-lg" style={{ background: 'linear-gradient(135deg, #0f2744 0%, #1a3a5c 50%, #1a6b3c 100%)', minHeight: 140 }}>
        <div className="absolute inset-0 opacity-[0.07]">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-amber-400 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-green-400 blur-3xl" />
        </div>
        <div className="relative p-5 md:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-11 h-11 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-xl flex-shrink-0">إ</div>
              <div>
                <h1 className="text-lg font-black text-white">🏫 {SCHOOL_FULL_NAME}</h1>
                <p className="text-blue-200 text-xs">{SCHOOL_FULL_ADDRESS}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-amber-300 text-xs">{getTodayDisplay()}</span>
              {user && (
                <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white px-3 py-1 rounded-full text-xs">
                  <span className={`w-1.5 h-1.5 rounded-full ${user.role === 'admin' ? 'bg-amber-400' : 'bg-green-400'}`} />
                  {user.role === 'admin' ? '👑 مالك النظام' : '👤 مستخدم'}: {user.name}
                </span>
              )}
            </div>
          </div>
          {/* Share link */}
          <div className="bg-white/10 border border-white/20 rounded-xl p-3 hidden sm:block">
            <p className="text-blue-300 text-xs mb-2 font-semibold">🔗 رابط مشاركة الموقع</p>
            <div className="flex gap-2 items-center">
              <code className="text-white text-xs font-mono">{shareUrl}</code>
              <button
                onClick={() => { navigator.clipboard.writeText(shareUrl); }}
                className="bg-amber-400 text-[#0f2744] px-2 py-1 rounded text-xs font-bold hover:bg-amber-300"
              >
                📋
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="rounded-xl h-24 bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {statCards.map((card, i) => (
            <div
              key={i}
              onClick={() => navigate(card.path)}
              className={`bg-gradient-to-br ${card.bg} text-white rounded-xl p-3 shadow-md cursor-pointer hover:scale-105 transition-transform active:scale-95`}
            >
              <div className="flex items-start justify-between mb-1.5">
                <p className="text-xs opacity-80 leading-tight">{card.label}</p>
                <span className="text-lg opacity-90 flex-shrink-0">{card.icon}</span>
              </div>
              <p className="text-lg font-black leading-tight mb-0.5">{card.value}</p>
              <p className="text-xs opacity-60 truncate">{card.sub}</p>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h2 className="text-sm font-bold text-[#0f2744] mb-3 flex items-center gap-2">
          <span>⚡</span> الوصول السريع
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2">
          {quickLinks.map((link, i) => (
            <button
              key={i}
              onClick={() => navigate(link.path)}
              className={`${link.bg} border rounded-xl p-3 text-center transition-all hover:shadow-md active:scale-95 relative`}
            >
              <div className="text-xl mb-1">{link.icon}</div>
              <p className="text-xs font-semibold leading-tight">{link.label}</p>
              {link.label === 'الطلبات' && pendingRequests > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {pendingRequests}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Data Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Students */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#0f2744] text-sm flex items-center gap-2">
              <span>👤</span> آخر الطلاب المسجلين
            </h3>
            <button onClick={() => navigate('/students')} className="text-xs text-blue-600 hover:text-blue-800 font-medium">عرض الكل ←</button>
          </div>
          {recentStudents.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-sm">لا يوجد طلاب بعد</p>
              <button onClick={() => navigate('/students/add')} className="mt-3 px-4 py-1.5 bg-[#0f2744] text-white rounded-lg text-xs font-semibold">إضافة طالب</button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentStudents.map(s => (
                <div
                  key={s.id}
                  onClick={() => navigate(`/students/record?reg=${s.regNo}`)}
                  className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer group"
                >
                  {s.profilePhoto ? (
                    <img src={s.profilePhoto} alt={s.firstName} className="w-9 h-9 rounded-full object-cover border-2 border-blue-100 flex-shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#0f2744] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {s.firstName?.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-800 truncate">{s.firstName}</p>
                    <p className="text-xs text-gray-500 font-mono">{s.regNo}</p>
                  </div>
                  <span className="text-gray-400 group-hover:text-blue-500 text-xs">←</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Fees */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#0f2744] text-sm flex items-center gap-2">
              <span>💰</span> آخر الفواتير الصادرة
            </h3>
            <button onClick={() => navigate('/fees')} className="text-xs text-blue-600 hover:text-blue-800 font-medium">عرض الكل ←</button>
          </div>
          {recentFees.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-3xl mb-2">🧾</p>
              <p className="text-sm">لا توجد فواتير بعد</p>
              <button onClick={() => navigate('/fees/add')} className="mt-3 px-4 py-1.5 bg-green-600 text-white rounded-lg text-xs font-semibold">إضافة فاتورة</button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentFees.map(f => (
                <div key={f.id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg hover:bg-green-50 transition-colors cursor-pointer" onClick={() => navigate('/fees')}>
                  <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-lg flex-shrink-0">🧾</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-800 truncate">{f.studentName || 'طالب'}</p>
                    <p className="text-xs text-gray-500">{f.date} • {f.year}</p>
                  </div>
                  <span className="text-sm font-black text-green-700 whitespace-nowrap">{formatCurrency(f.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Developer card */}
        <KhalidBrand variant="full" />
      </div>

      {/* School Info + Portal Links */}
      <div className="bg-gradient-to-l from-blue-50 to-green-50 border border-blue-100 rounded-xl p-4">
        <h3 className="font-bold text-[#0f2744] text-sm mb-3 flex items-center gap-2">
          <span>🏫</span> معلومات المدرسة
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs mb-4">
          {[
            { label: 'الدولة', value: 'اليمن' },
            { label: 'المحافظة', value: 'الضالع' },
            { label: 'المديرية', value: 'قعطبة' },
            { label: 'الناحية', value: 'بلاد العود' },
            { label: 'القرية', value: 'عزاب' },
            { label: 'العام الدراسي', value: ACADEMIC_YEARS[0] },
          ].map(item => (
            <div key={item.label} className="text-center bg-white rounded-lg p-2.5 border border-blue-100 shadow-sm">
              <p className="text-gray-400 text-xs mb-0.5">{item.label}</p>
              <p className="font-bold text-[#0f2744] text-sm">{item.value}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/student" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#0f2744] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-[#1a3a5c] transition-colors">
            🎓 بوابة الطلاب
          </a>
          <a href="/news" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-amber-600 transition-colors">
            📰 أخبار المدرسة
          </a>
          <a href="/community" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors">
            🇾🇪 المجتمع اليمني
          </a>
          <button
            onClick={() => { navigator.clipboard.writeText(window.location.origin + '/student'); }}
            className="flex items-center gap-2 bg-blue-100 border border-blue-200 text-blue-800 px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-200 transition-colors">
            📋 نسخ رابط بوابة الطلاب
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
