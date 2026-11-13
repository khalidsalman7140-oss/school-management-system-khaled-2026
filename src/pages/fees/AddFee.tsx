import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFeesDB, saveFeeDB, deleteFeeDB, getStudentsDB, getGradesDB } from '@/lib/db';
import { FeeInvoice, Student, Grade } from '@/types';
import { formatCurrency, getTodayDate } from '@/lib/utils';
import { MONTHS_AR, ACADEMIC_YEARS } from '@/constants';
import { toast } from 'sonner';

const AddFee: React.FC = () => {
  const navigate = useNavigate();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);

  const empty = { studentId: '', year: ACADEMIC_YEARS[0], month: MONTHS_AR[new Date().getMonth()], tuitionFee: 0, courseFee: 0, libraryFee: 0, transportFee: 0 };
  const [form, setForm] = useState(empty);
  const [student, setStudent] = useState<Student | null>(null);
  const [lastId, setLastId] = useState('');

  useEffect(() => {
    Promise.all([getGradesDB(), getStudentsDB()]).then(([g, s]) => { setGrades(g); setStudents(s); });
  }, []);

  useEffect(() => {
    if (form.studentId) setStudent(students.find(s => s.id === form.studentId) || null);
    else setStudent(null);
  }, [form.studentId, students]);

  const total = (form.tuitionFee || 0) + (form.courseFee || 0) + (form.libraryFee || 0) + (form.transportFee || 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name.endsWith('Fee') ? parseFloat(value) || 0 : value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId) { toast.error('يرجى اختيار الطالب'); return; }
    setLoading(true);
    try {
      const fee = await saveFeeDB({ ...form, date: getTodayDate() });
      setLastId(fee.id.slice(0, 8).toUpperCase());
      toast.success('✅ تم حفظ الفاتورة بنجاح!');
      setForm(empty);
      setStudent(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'خطأ';
      toast.error('خطأ: ' + msg);
    } finally {
      setLoading(false);
    }
  };

  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';

  return (
    <div>
      <div className="page-title">💰 إضافة فاتورة رسوم جديدة</div>

      {lastId && (
        <div className="mb-4 bg-green-50 border-2 border-green-400 text-green-800 px-5 py-4 rounded-xl font-semibold">
          ✅ تم حفظ الفاتورة! رقم الفاتورة: <strong className="font-mono text-blue-700">{lastId}</strong>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">📋 Insert Student Fee Information — إضافة رسوم الطالب</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <label className="form-label">📅 تاريخ اليوم</label>
                <input type="text" value={getTodayDate()} readOnly className="form-input auto-field" />
              </div>
              <div>
                <label className="form-label">👤 اختيار الطالب *</label>
                <select name="studentId" value={form.studentId} onChange={handleChange} className="form-input" required>
                  <option value="">-- اختر الطالب --</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} — {s.regNo}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">اسم الطالب (تلقائي)</label>
                <input type="text" value={student ? `${student.firstName} ${student.lastName}` : ''} readOnly className="form-input auto-field" placeholder="يُجلب تلقائياً" />
              </div>
              <div>
                <label className="form-label">الصف الدراسي (تلقائي)</label>
                <input type="text" value={student ? getGradeName(student.gradeId) : ''} readOnly className="form-input auto-field" placeholder="يُجلب تلقائياً" />
              </div>
              <div>
                <label className="form-label">السنة الدراسية</label>
                <select name="year" value={form.year} onChange={handleChange} className="form-input">
                  {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">الشهر</label>
                <select name="month" value={form.month} onChange={handleChange} className="form-input">
                  {MONTHS_AR.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { name: 'tuitionFee', label: 'الرسوم الدراسية', value: form.tuitionFee },
                { name: 'courseFee', label: 'رسوم الدورات', value: form.courseFee },
                { name: 'libraryFee', label: 'رسوم المكتبة', value: form.libraryFee },
                { name: 'transportFee', label: 'رسوم وسائل النقل', value: form.transportFee },
              ].map(field => (
                <div key={field.name}>
                  <label className="form-label">{field.label}</label>
                  <input type="number" name={field.name} value={field.value || ''} onChange={handleChange} className="form-input" placeholder="0" min="0" />
                </div>
              ))}
              <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-4 text-white">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-base">💰 مجموع الرسوم (تلقائي)</span>
                  <span className="text-2xl font-black">{formatCurrency(total)}</span>
                </div>
                <div className="text-xs opacity-80 mt-2 space-y-0.5">
                  {[['رسوم دراسية', form.tuitionFee], ['دورات', form.courseFee], ['مكتبة', form.libraryFee], ['نقل', form.transportFee]].map(([label, val]) => (
                    <div key={label as string} className="flex justify-between">
                      <span>{label}:</span><span>{(val as number).toLocaleString()} ريال</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-6">
          <button type="button" onClick={() => { setForm(empty); setStudent(null); setLastId(''); }} className="btn-secondary">🗑️ تفريغ الحقول</button>
          <button type="button" onClick={() => navigate('/fees')} className="btn-danger">✖ Cancel</button>
          <button type="submit" disabled={loading} className="btn-success px-8">
            {loading ? '⏳ جاري الحفظ...' : '➕ إضافة الفاتورة'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddFee;
