import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { SCHOOL_FULL_NAME } from '@/constants';

// ══════════════════════════════════════════════════════════════════
// 📊 ANALYTICS DASHBOARD — Visitor stats, subscribers, posts, certificates
// ══════════════════════════════════════════════════════════════════

interface Stats {
  totalStudents: number;
  totalPosts: number;
  totalSubscribers: number;
  totalCertificates: number;
  todayViews: number;
  totalViews: number;
  postsByType: Record<string, number>;
  recentViews: { page: string; visitor_type: string; viewed_at: string }[];
  topPages: { page: string; count: number }[];
}

const Analytics: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscribers, setSubscribers] = useState<{email: string; name: string | null; subscribed_at: string}[]>([]);

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];

    const [
      studentsRes, postsRes, subRes, marksRes,
      todayViewsRes, totalViewsRes, recentViewsRes
    ] = await Promise.all([
      supabase.from('students').select('id', { count: 'exact', head: true }),
      supabase.from('school_posts').select('post_type'),
      supabase.from('subscribers').select('email, name, subscribed_at').order('subscribed_at', { ascending: false }),
      supabase.from('student_marks').select('id', { count: 'exact', head: true }),
      supabase.from('page_views').select('id', { count: 'exact', head: true }).gte('viewed_at', today),
      supabase.from('page_views').select('id', { count: 'exact', head: true }),
      supabase.from('page_views').select('page, visitor_type, viewed_at').order('viewed_at', { ascending: false }).limit(20),
    ]);

    const postsByType: Record<string, number> = {};
    (postsRes.data || []).forEach(p => {
      postsByType[p.post_type] = (postsByType[p.post_type] || 0) + 1;
    });

    // Compute top pages
    const pageCount: Record<string, number> = {};
    (recentViewsRes.data || []).forEach(v => {
      pageCount[v.page] = (pageCount[v.page] || 0) + 1;
    });
    const topPages = Object.entries(pageCount).map(([page, count]) => ({ page, count })).sort((a, b) => b.count - a.count).slice(0, 5);

    setStats({
      totalStudents: studentsRes.count || 0,
      totalPosts: (postsRes.data || []).length,
      totalSubscribers: (subRes.data || []).length,
      totalCertificates: marksRes.count || 0,
      todayViews: todayViewsRes.count || 0,
      totalViews: totalViewsRes.count || 0,
      postsByType,
      recentViews: recentViewsRes.data || [],
      topPages,
    });
    setSubscribers(subRes.data || []);
    setLoading(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-[#0f2744]/20 border-t-[#0f2744] rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">جاري تحميل الإحصاءات...</p>
      </div>
    </div>
  );

  const statCards = [
    { icon: '👥', label: 'إجمالي الطلاب', value: stats?.totalStudents || 0, color: 'from-blue-600 to-blue-800', suffix: 'طالب' },
    { icon: '📢', label: 'المنشورات', value: stats?.totalPosts || 0, color: 'from-amber-600 to-amber-800', suffix: 'منشور' },
    { icon: '🔔', label: 'المشتركين', value: stats?.totalSubscribers || 0, color: 'from-green-600 to-green-800', suffix: 'مشترك' },
    { icon: '🎓', label: 'سجلات الدرجات', value: stats?.totalCertificates || 0, color: 'from-purple-600 to-purple-800', suffix: 'سجل' },
    { icon: '👁️', label: 'زيارات اليوم', value: stats?.todayViews || 0, color: 'from-teal-600 to-teal-800', suffix: 'زيارة' },
    { icon: '📊', label: 'إجمالي الزيارات', value: stats?.totalViews || 0, color: 'from-indigo-600 to-indigo-800', suffix: 'زيارة' },
  ];

  const visitorLabels: Record<string, string> = {
    admin: '👑 مدير',
    student: '🎓 طالب',
    visitor: '👤 زائر',
    anonymous: '🌐 مجهول',
  };

  const pageLabels: Record<string, string> = {
    '/': '🏠 الرئيسية',
    '/news': '📰 الأخبار',
    '/student': '🎓 بوابة الطلاب',
    '/dashboard': '⚙️ لوحة التحكم',
    '/login': '🔐 تسجيل الدخول',
  };

  return (
    <div dir="rtl">
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0">📊 لوحة الإحصاءات والمتابعة</div>
        <button onClick={loadStats} className="btn-secondary text-xs">🔄 تحديث</button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} text-white rounded-xl p-4 text-center shadow-sm`}>
            <div className="text-2xl mb-1">{c.icon}</div>
            <p className="text-2xl font-black">{c.value.toLocaleString('ar')}</p>
            <p className="text-xs opacity-80 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Posts by Type */}
        <div className="school-card">
          <h3 className="font-bold text-[#0f2744] mb-4 text-sm">📢 المنشورات حسب النوع</h3>
          {Object.entries(stats?.postsByType || {}).length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">لا توجد منشورات</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(stats?.postsByType || {}).map(([type, count]) => {
                const icons: Record<string, string> = { announcement: '📢', event: '🎉', result: '📊', news: '📰' };
                const labels: Record<string, string> = { announcement: 'إعلانات', event: 'فعاليات', result: 'نتائج', news: 'أخبار' };
                const total = stats?.totalPosts || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-gray-700">{icons[type]} {labels[type] || type}</span>
                      <span className="text-sm font-black text-[#0f2744]">{count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-[#0f2744] h-2 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Pages */}
        <div className="school-card">
          <h3 className="font-bold text-[#0f2744] mb-4 text-sm">🔝 أكثر الصفحات زيارة</h3>
          {(stats?.topPages || []).length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">لا توجد بيانات بعد</p>
          ) : (
            <div className="space-y-2">
              {(stats?.topPages || []).map((p, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <span className="text-sm text-gray-700">{pageLabels[p.page] || p.page}</span>
                  <span className="text-sm font-black text-[#0f2744]">{p.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Visits */}
        <div className="school-card">
          <h3 className="font-bold text-[#0f2744] mb-4 text-sm">🕒 آخر الزيارات</h3>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {(stats?.recentViews || []).slice(0, 10).map((v, i) => (
              <div key={i} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-2 py-1.5">
                <span className="text-gray-700">{pageLabels[v.page] || v.page}</span>
                <div className="text-right">
                  <p className="text-gray-500">{visitorLabels[v.visitor_type] || v.visitor_type}</p>
                  <p className="text-gray-400">{new Date(v.viewed_at).toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            ))}
            {(stats?.recentViews || []).length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">لا توجد زيارات مسجلة بعد</p>
            )}
          </div>
        </div>
      </div>

      {/* Subscribers Table */}
      <div className="school-card mt-6">
        <h3 className="font-bold text-[#0f2744] mb-4 text-sm">🔔 المشتركون في الأخبار ({subscribers.length})</h3>
        {subscribers.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">لا يوجد مشتركون بعد</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#0f2744] text-white">
                <tr>
                  <th className="px-4 py-2.5 text-right">#</th>
                  <th className="px-4 py-2.5 text-right">الاسم</th>
                  <th className="px-4 py-2.5 text-right">البريد الإلكتروني</th>
                  <th className="px-4 py-2.5 text-center">تاريخ الاشتراك</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-2.5 text-gray-400">{i + 1}</td>
                    <td className="px-4 py-2.5 font-semibold">{s.name || '-'}</td>
                    <td className="px-4 py-2.5 font-mono text-blue-600 text-xs" dir="ltr">{s.email}</td>
                    <td className="px-4 py-2.5 text-center text-xs text-gray-500">
                      {new Date(s.subscribed_at).toLocaleDateString('ar-YE')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
