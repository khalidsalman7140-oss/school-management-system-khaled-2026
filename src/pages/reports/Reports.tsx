import React, { useState, useEffect } from 'react';
import { getStudentsDB, getFeesDB, getMarksDB, getAttendanceDB, getBooksDB } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';
import { ACADEMIC_YEARS } from '@/constants';

const Reports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'fees' | 'marks' | 'attendance'>('overview');
  const [year, setYear] = useState(ACADEMIC_YEARS[0]);
  const [data, setData] = useState({
    totalStudents: 0, maleStudents: 0, femaleStudents: 0,
    totalFees: 0, totalInvoices: 0, totalBooks: 0,
    gradeStats: [] as { name: string; count: number }[],
    feeByMonth: [] as { month: string; total: number }[],
    passRate: 0, failRate: 0,
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [students, fees, marks, books] = await Promise.all([
        getStudentsDB(), getFeesDB(), getMarksDB(), getBooksDB()
      ]);

      const yearFees = fees.filter(f => f.year === year);
      const feeByMonth: Record<string, number> = {};
      yearFees.forEach(f => { feeByMonth[f.month] = (feeByMonth[f.month] || 0) + f.total; });

      const passMarks = marks.filter(m => m.finalScore >= 50).length;
      const passRate = marks.length ? Math.round((passMarks / marks.length) * 100) : 0;

      setData({
        totalStudents: students.length,
        maleStudents: students.filter(s => s.gender === 'male').length,
        femaleStudents: students.filter(s => s.gender === 'female').length,
        totalFees: yearFees.reduce((sum, f) => sum + f.total, 0),
        totalInvoices: yearFees.length,
        totalBooks: books.length,
        gradeStats: [],
        feeByMonth: Object.entries(feeByMonth).map(([month, total]) => ({ month, total })),
        passRate,
        failRate: 100 - passRate,
      });
      setLoading(false);
    })();
  }, [year]);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">جاري تحميل التقارير...</p>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0">📈 التقارير والإحصائيات</div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-gray-600">السنة:</label>
          <select value={year} onChange={e => setYear(e.target.value)} className="form-input w-auto">
            {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={() => window.print()} className="btn-primary text-sm no-print">🖨️ طباعة</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'إجمالي الطلاب', value: data.totalStudents, icon: '👥', bg: 'from-[#0f2744] to-[#1a3a5c]' },
          { label: 'إجمالي الرسوم', value: formatCurrency(data.totalFees), icon: '💰', bg: 'from-green-700 to-green-900' },
          { label: 'نسبة النجاح', value: `${data.passRate}%`, icon: '🏆', bg: 'from-amber-600 to-amber-800' },
          { label: 'الكتب', value: data.totalBooks, icon: '📚', bg: 'from-purple-700 to-purple-900' },
        ].map((card, i) => (
          <div key={i} className={`bg-gradient-to-br ${card.bg} text-white rounded-xl p-5 shadow-md`}>
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm opacity-80">{card.label}</p>
              <span className="text-2xl opacity-90">{card.icon}</span>
            </div>
            <p className="text-2xl font-black">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Gender Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="school-card">
          <h3 className="font-bold text-[#0f2744] mb-4 text-sm">👥 توزيع الطلاب حسب الجنس</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-blue-700">👦 ذكور: {data.maleStudents}</span>
                <span className="text-gray-500">{data.totalStudents ? Math.round((data.maleStudents / data.totalStudents) * 100) : 0}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
                <div className="h-4 bg-blue-600 rounded-full transition-all" style={{ width: `${data.totalStudents ? (data.maleStudents / data.totalStudents) * 100 : 0}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-pink-700">👧 إناث: {data.femaleStudents}</span>
                <span className="text-gray-500">{data.totalStudents ? Math.round((data.femaleStudents / data.totalStudents) * 100) : 0}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
                <div className="h-4 bg-pink-500 rounded-full transition-all" style={{ width: `${data.totalStudents ? (data.femaleStudents / data.totalStudents) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="school-card">
          <h3 className="font-bold text-[#0f2744] mb-4 text-sm">📊 نسب النجاح والرسوب</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-green-700">🟢 ناجحون</span>
                <span className="text-gray-500">{data.passRate}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
                <div className="h-4 bg-green-600 rounded-full transition-all" style={{ width: `${data.passRate}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-semibold text-red-700">🔴 راسبون</span>
                <span className="text-gray-500">{data.failRate}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
                <div className="h-4 bg-red-500 rounded-full transition-all" style={{ width: `${data.failRate}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fee by Month */}
      {data.feeByMonth.length > 0 && (
        <div className="school-card">
          <h3 className="font-bold text-[#0f2744] mb-4 text-sm">💰 الرسوم المحصّلة شهرياً — {year}</h3>
          <div className="space-y-2">
            {data.feeByMonth.map(item => {
              const max = Math.max(...data.feeByMonth.map(f => f.total));
              const pct = max ? (item.total / max) * 100 : 0;
              return (
                <div key={item.month} className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-600 w-20 text-right">{item.month}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div className="h-6 bg-gradient-to-r from-green-500 to-green-700 rounded-full flex items-center pr-3 transition-all" style={{ width: `${pct}%`, minWidth: '60px' }}>
                      <span className="text-white text-xs font-bold">{item.total.toLocaleString()}</span>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-green-700 w-28 text-left">{formatCurrency(item.total)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
