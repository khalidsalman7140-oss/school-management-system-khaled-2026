import React, { useState, useEffect } from 'react';
import { getStudentsDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { Student, Grade, Section } from '@/types';
import { getFeesDB, getMarksDB } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

const Search: React.FC = () => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'students' | 'fees' | 'marks'>('students');
  const [students, setStudents] = useState<Student[]>([]);
  const [fees, setFees] = useState<{ id: string; studentId: string; year: string; month: string; total: number; studentName?: string }[]>([]);
  const [marks, setMarks] = useState<{ id: string; studentId: string; subjectId: string; finalScore: number; examType: string; subjectName?: string }[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);

  useEffect(() => {
    Promise.all([getGradesDB(), getSectionsDB()]).then(([g, s]) => { setGrades(g); setSections(s); });
  }, []);

  useEffect(() => {
    if (query.length >= 2) {
      const q = query.toLowerCase();
      getStudentsDB().then(all => setStudents(all.filter(s =>
        `${s.firstName} ${s.lastName} ${s.regNo} ${s.rollNo} ${s.phone} ${s.fatherName}`.toLowerCase().includes(q)
      )));
      getFeesDB().then(all => setFees(all.filter(f =>
        (f.studentName || '').toLowerCase().includes(q) || f.year.includes(q) || f.month.includes(q)
      )));
      getMarksDB().then(all => setMarks(all.filter(m =>
        (m.subjectName || '').toLowerCase().includes(q)
      )));
    } else {
      setStudents([]); setFees([]); setMarks([]);
    }
  }, [query]);

  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';
  const total = students.length + fees.length + marks.length;

  return (
    <div>
      <div className="page-title">🔍 محركات البحث المتقدم</div>
      <div className="school-card mb-6">
        <div className="relative">
          <input type="text" value={query} onChange={e => setQuery(e.target.value)} className="form-input text-base py-4 pr-12" placeholder="ابحث عن طالب، فاتورة، درجات... (الاسم، رقم القيد، الهاتف)" autoFocus />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">🔍</span>
        </div>
        {query.length >= 2 && <p className="text-sm text-gray-500 mt-2">تم العثور على <strong className="text-[#0f2744]">{total}</strong> نتيجة</p>}
      </div>

      {query.length >= 2 && total > 0 && (
        <>
          <div className="flex gap-2 mb-4 flex-wrap">
            {[
              { id: 'students' as const, label: `👤 الطلاب (${students.length})` },
              { id: 'fees' as const, label: `💰 الفواتير (${fees.length})` },
              { id: 'marks' as const, label: `📊 الدرجات (${marks.length})` },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.id ? 'bg-[#0f2744] text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'students' && (
            <div className="school-card overflow-hidden p-0">
              {students.length === 0 ? <div className="text-center py-8 text-gray-400">لا توجد نتائج للطلاب</div> : (
                <table className="w-full text-sm">
                  <thead><tr className="table-header">
                    <th className="px-4 py-3 text-right">صورة</th>
                    <th className="px-4 py-3 text-right">اسم الطالب</th>
                    <th className="px-4 py-3 text-right">رقم القيد</th>
                    <th className="px-4 py-3 text-right">الصف</th>
                    <th className="px-4 py-3 text-right">الشعبة</th>
                    <th className="px-4 py-3 text-right">الهاتف</th>
                  </tr></thead>
                  <tbody>
                    {students.map((s, i) => (
                      <tr key={s.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                        <td className="px-4 py-2.5">
                          {s.profilePhoto ? <img src={s.profilePhoto} alt={s.firstName} className="w-8 h-8 rounded-full object-cover" /> : <div className="w-8 h-8 rounded-full bg-[#0f2744] flex items-center justify-center text-white text-xs">{s.firstName?.charAt(0)}</div>}
                        </td>
                        <td className="px-4 py-2.5 font-semibold">{s.firstName} {s.lastName}</td>
                        <td className="px-4 py-2.5 font-mono text-blue-700 font-bold">{s.regNo}</td>
                        <td className="px-4 py-2.5 text-xs">{getGradeName(s.gradeId)}</td>
                        <td className="px-4 py-2.5 text-xs">{getSectionName(s.sectionId)}</td>
                        <td className="px-4 py-2.5">{s.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'fees' && (
            <div className="school-card overflow-hidden p-0">
              {fees.length === 0 ? <div className="text-center py-8 text-gray-400">لا توجد نتائج</div> : (
                <table className="w-full text-sm">
                  <thead><tr className="table-header">
                    <th className="px-4 py-3 text-right">الطالب</th>
                    <th className="px-4 py-3 text-right">السنة</th>
                    <th className="px-4 py-3 text-right">الشهر</th>
                    <th className="px-4 py-3 text-right">الإجمالي</th>
                  </tr></thead>
                  <tbody>
                    {fees.map((f, i) => (
                      <tr key={f.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                        <td className="px-4 py-2.5 font-semibold">{f.studentName || '-'}</td>
                        <td className="px-4 py-2.5">{f.year}</td>
                        <td className="px-4 py-2.5">{f.month}</td>
                        <td className="px-4 py-2.5 font-bold text-green-700">{formatCurrency(f.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'marks' && (
            <div className="school-card overflow-hidden p-0">
              {marks.length === 0 ? <div className="text-center py-8 text-gray-400">لا توجد نتائج</div> : (
                <table className="w-full text-sm">
                  <thead><tr className="table-header">
                    <th className="px-4 py-3 text-right">المادة</th>
                    <th className="px-4 py-3 text-center">الاختبار</th>
                    <th className="px-4 py-3 text-center">الدرجة</th>
                  </tr></thead>
                  <tbody>
                    {marks.map((m, i) => (
                      <tr key={m.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                        <td className="px-4 py-2.5 font-semibold">{m.subjectName || '-'}</td>
                        <td className="px-4 py-2.5 text-center text-xs">{m.examType === 'midterm' ? 'نصف السنة' : 'نهائي'}</td>
                        <td className="px-4 py-2.5 text-center font-black text-green-700">{m.finalScore}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}

      {query.length < 2 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-6xl mb-4">🔍</p>
          <p className="text-xl font-semibold text-gray-500">ابدأ البحث...</p>
          <p className="text-sm mt-2">اكتب اسم الطالب أو رقم القيد أو رقم الهاتف</p>
        </div>
      )}
    </div>
  );
};

export default Search;
