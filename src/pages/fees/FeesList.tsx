import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFeesDB, deleteFeeDB } from '@/lib/db';
import { FeeInvoice } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

const FeesList: React.FC = () => {
  const navigate = useNavigate();
  const [fees, setFees] = useState<FeeInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    setFees(await getFeesDB());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = fees.filter(f => {
    const q = search.toLowerCase();
    return !q || (f.studentName || '').toLowerCase().includes(q) || f.year.includes(q) || f.month.includes(q);
  });

  const totalCollected = filtered.reduce((sum, f) => sum + f.total, 0);

  const handleDelete = async (id: string) => {
    if (!window.confirm('حذف هذه الفاتورة؟')) return;
    try { await deleteFeeDB(id); toast.success('تم الحذف'); load(); } catch { toast.error('خطأ في الحذف'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0">💰 قائمة الفواتير</div>
        <button onClick={() => navigate('/fees/add')} className="btn-success">➕ فاتورة جديدة</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-green-700 to-green-900 text-white rounded-xl p-5">
          <p className="text-sm opacity-80">إجمالي المحصّل</p>
          <p className="text-2xl font-black mt-1">{formatCurrency(totalCollected)}</p>
        </div>
        <div className="bg-gradient-to-br from-[#0f2744] to-[#1a3a5c] text-white rounded-xl p-5">
          <p className="text-sm opacity-80">عدد الفواتير</p>
          <p className="text-2xl font-black mt-1">{filtered.length}</p>
        </div>
        <div className="bg-gradient-to-br from-amber-600 to-amber-800 text-white rounded-xl p-5">
          <p className="text-sm opacity-80">متوسط الفاتورة</p>
          <p className="text-2xl font-black mt-1">{filtered.length ? formatCurrency(totalCollected / filtered.length) : '0'}</p>
        </div>
      </div>

      <div className="school-card mb-4">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="form-input" placeholder="🔍 بحث باسم الطالب، السنة، الشهر..." />
      </div>

      <div className="school-card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-12 text-gray-400">
            <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4" />
            <p>جاري التحميل...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="table-header">
                  <th className="px-4 py-3 text-right">#</th>
                  <th className="px-4 py-3 text-right">الطالب</th>
                  <th className="px-4 py-3 text-right">التاريخ</th>
                  <th className="px-4 py-3 text-right">السنة</th>
                  <th className="px-4 py-3 text-right">الشهر</th>
                  <th className="px-4 py-3 text-center">الرسوم</th>
                  <th className="px-4 py-3 text-center">الدورات</th>
                  <th className="px-4 py-3 text-center">مكتبة</th>
                  <th className="px-4 py-3 text-center">نقل</th>
                  <th className="px-4 py-3 text-center">الإجمالي</th>
                  <th className="px-4 py-3 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={11} className="text-center py-12 text-gray-400">
                    <p className="text-4xl mb-2">🧾</p>
                    <p>لا توجد فواتير</p>
                    <button onClick={() => navigate('/fees/add')} className="mt-3 btn-success text-xs">➕ إضافة فاتورة</button>
                  </td></tr>
                ) : (
                  filtered.map((f, i) => (
                    <tr key={f.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                      <td className="px-4 py-2.5 text-gray-500">{i + 1}</td>
                      <td className="px-4 py-2.5 font-semibold">{f.studentName || '-'}</td>
                      <td className="px-4 py-2.5">{f.date}</td>
                      <td className="px-4 py-2.5">{f.year}</td>
                      <td className="px-4 py-2.5">{f.month}</td>
                      <td className="px-4 py-2.5 text-center">{f.tuitionFee.toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-center">{f.courseFee.toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-center">{f.libraryFee.toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-center">{f.transportFee.toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className="font-black text-green-700">{formatCurrency(f.total)}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <button onClick={() => handleDelete(f.id)} className="p-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200">🗑️</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeesList;
