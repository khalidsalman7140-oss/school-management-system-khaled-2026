import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStudentsDB, getMarksDB, getSubjectsDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { Student, StudentMark, Subject, Grade, Section } from '@/types';
import { getTodayDate } from '@/lib/utils';
import { ACADEMIC_YEARS, SCHOOL_FULL_NAME, SCHOOL_FULL_ADDRESS } from '@/constants';

const StudentMarksReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [studentId, setStudentId] = useState('');
  const [examType, setExamType] = useState('');
  const [year, setYear] = useState(ACADEMIC_YEARS[0]);
  const [student, setStudent] = useState<Student | null>(null);
  const [marks, setMarks] = useState<StudentMark[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([getStudentsDB(), getSubjectsDB(), getGradesDB(), getSectionsDB()])
      .then(([s, sub, g, sec]) => { setStudents(s); setSubjects(sub); setGrades(g); setSections(sec); });
  }, []);

  const handleView = async () => {
    if (!studentId) { alert('يرجى اختيار الطالب'); return; }
    setLoading(true);
    const found = students.find(s => s.id === studentId);
    setStudent(found || null);
    const m = await getMarksDB(studentId, examType || undefined, year || undefined);
    setMarks(m);
    setSearched(true);
    setLoading(false);
  };

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || '-';
  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';

  const totalFinal = marks.reduce((sum, m) => sum + m.finalScore, 0);
  const average = marks.length ? (totalFinal / marks.length).toFixed(1) : '0';

  return (
    <div>
      <div className="page-title">📊 النتائج الدراسية للطلاب</div>
      <div className="school-card mb-6">
        <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
          <h3 className="font-bold text-white">🔍 Student Marks Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="form-label">اختيار الطالب *</label>
            <select value={studentId} onChange={e => setStudentId(e.target.value)} className="form-input">
              <option value="">-- اختر الطالب --</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} — {s.regNo}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">نوع الاختبار</label>
            <select value={examType} onChange={e => setExamType(e.target.value)} className="form-input">
              <option value="">-- كل الاختبارات --</option>
              <option value="midterm">نصف السنة</option>
              <option value="final">نهائي</option>
            </select>
          </div>
          <div>
            <label className="form-label">السنة الدراسية</label>
            <select value={year} onChange={e => setYear(e.target.value)} className="form-input">
              {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-4 justify-end">
          <button onClick={() => { setStudentId(''); setExamType(''); setStudent(null); setMarks([]); setSearched(false); }} className="btn-secondary">🔄 مسح</button>
          <button onClick={() => navigate('/marks/certificate')} className="btn-warning">🎓 الشهادة</button>
          <button onClick={handleView} disabled={loading} className="btn-primary px-8">{loading ? '⏳' : '👁️'} عرض</button>
        </div>
      </div>

      {searched && student && (
        <div className="school-card">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-5 rounded-t-xl">
            <div className="flex items-center gap-4">
              {student.profilePhoto ? <img src={student.profilePhoto} alt={student.firstName} className="w-14 h-14 rounded-xl object-cover border-2 border-amber-400" /> : <div className="w-14 h-14 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-2xl">{student.firstName?.charAt(0)}</div>}
              <div>
                <h2 className="text-xl font-black text-white">{student.firstName} {student.lastName}</h2>
                <div className="flex flex-wrap gap-2 mt-1">
                  <span className="bg-amber-400 text-[#0f2744] px-3 py-0.5 rounded-full text-xs font-black font-mono">{student.regNo}</span>
                  <span className="bg-white/20 text-white px-3 py-0.5 rounded-full text-xs">{getGradeName(student.gradeId)} • {getSectionName(student.sectionId)}</span>
                </div>
              </div>
            </div>
          </div>
          {marks.length === 0 ? (
            <div className="text-center py-10 text-gray-400"><p className="text-4xl mb-2">📭</p><p>لا توجد درجات مسجلة</p></div>
          ) : (
            <>
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-sm border border-gray-200">
                  <thead><tr className="table-header">
                    <th className="px-4 py-3 text-right">#</th>
                    <th className="px-4 py-3 text-right">المادة</th>
                    <th className="px-4 py-3 text-center">نوع الاختبار</th>
                    <th className="px-4 py-3 text-center">درجة الاختبار</th>
                    <th className="px-4 py-3 text-center">المحصلة</th>
                    <th className="px-4 py-3 text-center">النهائية</th>
                    <th className="px-4 py-3 text-center">التقدير</th>
                  </tr></thead>
                  <tbody>
                    {marks.map((m, i) => (
                      <tr key={m.id} className={i % 2 === 0 ? 'table-row-even' : 'table-row-odd'}>
                        <td className="px-4 py-2.5 text-gray-500">{i + 1}</td>
                        <td className="px-4 py-2.5 font-semibold">{getSubjectName(m.subjectId)}</td>
                        <td className="px-4 py-2.5 text-center"><span className={`px-2 py-0.5 rounded-full text-xs ${m.examType === 'midterm' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{m.examType === 'midterm' ? 'نصف السنة' : 'نهائي'}</span></td>
                        <td className="px-4 py-2.5 text-center">{m.examScore}</td>
                        <td className="px-4 py-2.5 text-center">{m.classwork}</td>
                        <td className="px-4 py-2.5 text-center"><span className={`font-black text-lg ${m.finalScore >= 50 ? 'text-green-700' : 'text-red-600'}`}>{m.finalScore}</span></td>
                        <td className="px-4 py-2.5 text-center text-xs">{m.finalScore >= 90 ? '🥇 ممتاز' : m.finalScore >= 80 ? '🥈 جيد جداً' : m.finalScore >= 70 ? '🥉 جيد' : m.finalScore >= 60 ? '✅ مقبول' : '❌ راسب'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#0f2744] text-white font-bold">
                      <td colSpan={5} className="px-4 py-3 text-center">📊 المجموع الكلي</td>
                      <td className="px-4 py-3 text-center text-xl text-amber-400">{totalFinal}</td>
                      <td className="px-4 py-3 text-center">متوسط: {average}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className={`rounded-xl p-5 text-center text-white ${parseFloat(average) >= 50 ? 'bg-gradient-to-r from-green-600 to-green-800' : 'bg-gradient-to-r from-red-600 to-red-800'}`}>
                <p className="text-2xl font-black">{parseFloat(average) >= 50 ? '🎉 ناجح' : '❌ راسب'}</p>
                <p>مجموع: <strong>{totalFinal}</strong> | متوسط: <strong>{average}</strong></p>
              </div>
              <div className="flex gap-3 justify-end mt-4 no-print">
                <button onClick={() => navigate('/marks/certificate')} className="btn-warning">🎓 إصدار شهادة</button>
                <button onClick={() => window.print()} className="btn-primary">🖨️ طباعة</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentMarksReportPage;
