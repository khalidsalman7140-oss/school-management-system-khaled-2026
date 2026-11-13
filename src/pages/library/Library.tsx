import React, { useState, useEffect } from 'react';
import { getBooksDB, saveBookDB, updateBookDB, deleteBookDB } from '@/lib/db';
import { Book } from '@/types';
import { toast } from 'sonner';

const Library: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const empty = { title: '', author: '', isbn: '', category: '', quantity: 1, available: 1 };
  const [form, setForm] = useState(empty);

  const load = async () => {
    setLoading(true);
    setBooks(await getBooksDB());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = books.filter(b => {
    const q = search.toLowerCase();
    return !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q);
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) { toast.error('اسم الكتاب مطلوب'); return; }
    try {
      await saveBookDB(form);
      toast.success('✅ تم إضافة الكتاب');
      setForm(empty);
      setShowForm(false);
      load();
    } catch { toast.error('خطأ في الحفظ'); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('حذف هذا الكتاب؟')) return;
    try { await deleteBookDB(id); load(); toast.success('تم الحذف'); } catch { toast.error('خطأ في الحذف'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0">📚 إدارة المكتبة</div>
        <button onClick={() => setShowForm(!showForm)} className="btn-success">
          {showForm ? '✕ إغلاق' : '➕ إضافة كتاب'}
        </button>
      </div>

      {showForm && (
        <div className="school-card mb-6">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">📖 إضافة كتاب جديد</h3>
          </div>
          <form onSubmit={handleSave}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="form-label">اسم الكتاب *</label>
                <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="form-input" required />
              </div>
              <div>
                <label className="form-label">المؤلف</label>
                <input type="text" value={form.author} onChange={e => setForm(p => ({ ...p, author: e.target.value }))} className="form-input" />
              </div>
              <div>
                <label className="form-label">التصنيف</label>
                <input type="text" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="form-input" />
              </div>
              <div>
                <label className="form-label">الرقم الدولي ISBN</label>
                <input type="text" value={form.isbn} onChange={e => setForm(p => ({ ...p, isbn: e.target.value }))} className="form-input" dir="ltr" />
              </div>
              <div>
                <label className="form-label">الكمية الإجمالية</label>
                <input type="number" value={form.quantity} onChange={e => setForm(p => ({ ...p, quantity: parseInt(e.target.value) || 1, available: parseInt(e.target.value) || 1 }))} className="form-input" min="1" />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">إلغاء</button>
              <button type="submit" className="btn-success">💾 حفظ الكتاب</button>
            </div>
          </form>
        </div>
      )}

      <div className="school-card mb-4">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="form-input" placeholder="🔍 بحث بالاسم، المؤلف، التصنيف..." />
        <p className="text-sm text-gray-500 mt-2">إجمالي: <strong>{filtered.length}</strong> كتاب</p>
      </div>

      <div className="school-card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-12 text-gray-400">
            <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
            <p>جاري التحميل...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="table-header">
                  <th className="px-4 py-3 text-right">#</th>
                  <th className="px-4 py-3 text-right">اسم الكتاب</th>
                  <th className="px-4 py-3 text-right">المؤلف</th>
                  <th className="px-4 py-3 text-right">التصنيف</th>
                  <th className="px-4 py-3 text-center">الكمية</th>
                  <th className="px-4 py-3 text-center">المتاح</th>
                  <th className="px-4 py-3 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">
                    <p className="text-4xl mb-2">📚</p>
                    <p>لا توجد كتب مسجلة</p>
                    <button onClick={() => setShowForm(true)} className="mt-3 btn-success text-xs">➕ إضافة كتاب</button>
                  </td></tr>
                ) : (
                  filtered.map((b, i) => (
                    <tr key={b.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                      <td className="px-4 py-2.5 text-gray-500">{i + 1}</td>
                      <td className="px-4 py-2.5 font-semibold">{b.title}</td>
                      <td className="px-4 py-2.5">{b.author || '-'}</td>
                      <td className="px-4 py-2.5">{b.category || '-'}</td>
                      <td className="px-4 py-2.5 text-center">{b.quantity}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`font-bold ${b.available > 0 ? 'text-green-700' : 'text-red-600'}`}>{b.available}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <button onClick={() => handleDelete(b.id)} className="p-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200">🗑️</button>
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

export default Library;
