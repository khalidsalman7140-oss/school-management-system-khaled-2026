import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStudentsDB, getMarksDB, deleteMarkDB, getSubjectsDB, getGradesDB } from '@/lib/db';
import { StudentMark, Student, Subject, Grade } from '@/types';
import { ACADEMIC_YEARS } from '@/constants';
import { toast } from 'sonner';

const MarksList: React.FC = () => {
  const navigate = useNavigate();
  const [marks, setMarks] = useState<StudentMark[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStudent, setFilterStudent] = useState('');
  const [filterExam, setFilterExam] = useState('');
  const [filterYear, setFilterYear] = useState(ACADEMIC_YEARS[0]);

  const load = async () => {
    setLoading(true);
    const [m, s, sub, g] = await Promise.all([getMarksDB(), getStudentsDB(), getSubjectsDB(), getGradesDB()]);
    setMarks(m);
    setStudents(s);
    setSubjects(sub);
    setGrades(g);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = marks.filter(m => {
    return (!filterStudent || m.studentId === filterStudent) &&
      (!filterExam || m.examType === filterExam) &&
      (!filterYear || m.year === filterYear);
  });

  const getStudentName = (id: string) => { const s = students.find(s => s.id === id); return s ? `${s.firstName} ${s.lastName}` : '-'; };
  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || '-';

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل تريد حذف هذه الدرجة؟')) return;
    try { await deleteMarkDB(id); toast.success('تم الحذف'); load(); } catch { toast.error('خطأ في الحذف'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0">📊 لوحة محصلة الدرجات</div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/marks/certificate')} className="btn-warning text-sm">🎓 الشهادات</button>
          <button onClick={() => navigate('/marks/add')} className="btn-success">+ إدخال درجات</button>
        </div>
      </div>

      <div className="school-card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="form-label">الطالب</label>
            <select value={filterStudent} onChange={e => setFilterStudent(e.target.value)} className="form-input">
              <option value="">-- كل الطلاب --</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">نوع الاختبار</label>
            <select value={filterExam} onChange={e => setFilterExam(e.target.value)} className="form-input">
              <option value="">-- كل الاختبارات --</option>
              <option value="midterm">نصف السنة</option>
              <option value="final">نهائي</option>
            </select>
          </div>
          <div>
            <label className="form-label">السنة</label>
            <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className="form-input">
              <option value="">-- كل السنوات --</option>
              {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-3">إجمالي: <strong>{filtered.length}</strong> درجة مسجلة</p>
      </div>

      <div className="school-card overflow-hidden p-0">
        {loading ? (
          <div className="text-center py-12 text-gray-400">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
            <p>جاري التحميل...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="table-header">
                  <th className="px-4 py-3 text-right">الطالب</th>
                  <th className="px-4 py-3 text-right">المادة</th>
                  <th className="px-4 py-3 text-center">الاختبار</th>
                  <th className="px-4 py-3 text-center">درجة الاختبار</th>
                  <th className="px-4 py-3 text-center">المحصلة</th>
                  <th className="px-4 py-3 text-center">النهائية</th>
                  <th className="px-4 py-3 text-center">التقدير</th>
                  <th className="px-4 py-3 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">
                    <p className="text-4xl mb-2">📭</p>
                    <p>لا توجد درجات مسجلة</p>
                    <button onClick={() => navigate('/marks/add')} className="mt-3 btn-primary text-xs">+ إدخال درجات</button>
                  </td></tr>
                ) : (
                  filtered.map((m, i) => (
                    <tr key={m.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                      <td className="px-4 py-2.5 font-semibold">{getStudentName(m.studentId)}</td>
                      <td className="px-4 py-2.5">{getSubjectName(m.subjectId)}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.examType === 'midterm' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                          {m.examType === 'midterm' ? 'نصف السنة' : 'نهائي'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-center">{m.examScore}</td>
                      <td className="px-4 py-2.5 text-center">{m.classwork}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`font-black text-base ${m.finalScore >= 50 ? 'text-green-700' : 'text-red-600'}`}>{m.finalScore}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center text-xs">
                        {m.finalScore >= 90 ? '🥇 ممتاز' : m.finalScore >= 80 ? '🥈 جيد جداً' : m.finalScore >= 70 ? '🥉 جيد' : m.finalScore >= 60 ? '✅ مقبول' : '❌ راسب'}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <button onClick={() => handleDelete(m.id)} className="p-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200">🗑️</button>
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

export default MarksList;
