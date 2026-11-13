import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStudentsDB, saveMarkDB, getSubjectsDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { Student, Subject, Grade, Section } from '@/types';
import { ACADEMIC_YEARS } from '@/constants';
import { toast } from 'sonner';

// ══════════════════════════════════════════════════════════════════
// 📝 ADD MARK — Yemen official certificate columns:
// واجبات(20) | مواظبة(20) | شفوي(20) | تحريري(40) = مجموع(100)
// ══════════════════════════════════════════════════════════════════

const getGradeLabel = (score: number) => {
  if (score >= 90) return { label: '🥇 ممتاز', color: 'bg-green-100 text-green-800' };
  if (score >= 80) return { label: '🥈 جيد جداً', color: 'bg-blue-100 text-blue-800' };
  if (score >= 70) return { label: '🥉 جيد', color: 'bg-teal-100 text-teal-800' };
  if (score >= 60) return { label: '✅ مقبول', color: 'bg-amber-100 text-amber-800' };
  if (score >= 50) return { label: '⚠️ ضعيف', color: 'bg-orange-100 text-orange-800' };
  return { label: '❌ راسب', color: 'bg-red-100 text-red-800' };
};

const AddMark: React.FC = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);

  const empty = {
    studentId: '', subjectId: '',
    examType: 'midterm' as 'midterm' | 'final',
    year: ACADEMIC_YEARS[0],
    // Yemen certificate columns
    wajibat: 0,      // واجبات (20)
    muwazaba: 0,     // مواظبة (20)  
    shafawi: 0,      // شفوي (20)
    tahriri: 0,      // تحريري (40)
  };
  const [form, setForm] = useState(empty);
  const [student, setStudent] = useState<Student | null>(null);

  // Final score = wajibat + muwazaba + shafawi + tahriri
  const finalScore = (form.wajibat || 0) + (form.muwazaba || 0) + (form.shafawi || 0) + (form.tahriri || 0);
  const gradeInfo = getGradeLabel(finalScore);

  useEffect(() => {
    Promise.all([getStudentsDB(), getSubjectsDB(), getGradesDB(), getSectionsDB()])
      .then(([s, sub, g, sec]) => {
        setStudents(s);
        setFilteredStudents(s);
        setSubjects(sub);
        setGrades(g);
        setSections(sec);
      });
  }, []);

  useEffect(() => {
    if (form.studentId) setStudent(students.find(s => s.id === form.studentId) || null);
    else setStudent(null);
  }, [form.studentId, students]);

  useEffect(() => {
    if (searchInput.length >= 1) {
      const q = searchInput.toLowerCase();
      setFilteredStudents(students.filter(s =>
        `${s.firstName} ${s.lastName} ${s.regNo}`.toLowerCase().includes(q)
      ));
    } else {
      setFilteredStudents(students);
    }
  }, [searchInput, students]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const numFields = ['wajibat', 'muwazaba', 'shafawi', 'tahriri'];
    setForm(prev => ({ ...prev, [name]: numFields.includes(name) ? Math.min(parseFloat(value) || 0, name === 'tahriri' ? 40 : 20) : value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.subjectId) { toast.error('يرجى تحديد الطالب والمادة'); return; }
    setLoading(true);
    try {
      // Map Yemen certificate columns to DB columns:
      // classwork = wajibat (واجبات)
      // attendanceScore = muwazaba (مواظبة)
      // activityScore = shafawi (شفوي)
      // examScore = tahriri (تحريري)
      await saveMarkDB({
        studentId: form.studentId,
        subjectId: form.subjectId,
        examType: form.examType,
        year: form.year,
        examScore: form.tahriri,          // تحريري (40)
        classwork: form.wajibat,          // واجبات (20)
        activityScore: form.shafawi,      // شفوي (20)
        attendanceScore: form.muwazaba,   // مواظبة (20)
        disciplineScore: 0,
      });
      toast.success(`✅ تم حفظ درجات ${student?.firstName} بنجاح! — المجموع: ${finalScore}/100`);
      setForm(prev => ({ ...prev, wajibat: 0, muwazaba: 0, shafawi: 0, tahriri: 0, subjectId: '' }));
    } catch (err: unknown) {
      toast.error('خطأ في الحفظ: ' + (err instanceof Error ? err.message : 'خطأ'));
    } finally {
      setLoading(false);
    }
  };

  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';

  // Progress bar percentage
  const tahririPct = Math.min((form.tahriri / 40) * 100, 100);
  const otherPct = Math.min(((form.wajibat + form.muwazaba + form.shafawi) / 60) * 100, 100);

  return (
    <div dir="rtl">
      <div className="page-title">📝 إدخال درجات الطالب — النموذج اليمني الرسمي</div>

      <form onSubmit={handleSave}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Column 1: Student & Meta ── */}
          <div className="space-y-4">
            <div className="school-card">
              <h3 className="font-bold text-[#0f2744] mb-4 text-sm border-b pb-2">👤 اختيار الطالب</h3>
              <div className="space-y-3">
                <div>
                  <label className="form-label">🔍 بحث سريع</label>
                  <input
                    type="text"
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                    className="form-input"
                    placeholder="اكتب اسم أو رقم..."
                  />
                </div>
                <div>
                  <label className="form-label">الطالب ({filteredStudents.length}) *</label>
                  <select
                    name="studentId"
                    value={form.studentId}
                    onChange={handleChange}
                    className="form-input"
                    size={Math.min(6, filteredStudents.length + 1)}
                    required
                  >
                    <option value="">-- اختر --</option>
                    {filteredStudents.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.firstName} {s.lastName} | {s.regNo}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">نوع الاختبار</label>
                  <select name="examType" value={form.examType} onChange={handleChange} className="form-input">
                    <option value="monthly">شهري</option>
                    <option value="midterm">نصف سنوي</option>
                    <option value="final">نهائي</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">السنة الدراسية</label>
                  <select name="year" value={form.year} onChange={handleChange} className="form-input">
                    {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">المادة الدراسية *</label>
                  <select name="subjectId" value={form.subjectId} onChange={handleChange} className="form-input" required>
                    <option value="">-- اختر المادة --</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Student preview */}
            {student && (
              <div className="bg-[#0f2744] text-white rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  {student.profilePhoto ? (
                    <img src={student.profilePhoto} alt="" className="w-12 h-12 rounded-xl object-cover border-2 border-amber-400" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-xl">{student.firstName?.charAt(0)}</div>
                  )}
                  <div>
                    <p className="font-black">{student.firstName} {student.lastName}</p>
                    <p className="text-amber-400 text-xs font-mono">{student.regNo}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white/10 rounded-lg p-2">
                    <p className="opacity-70">الصف</p>
                    <p className="font-bold">{getGradeName(student.gradeId)}</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2">
                    <p className="opacity-70">الشعبة</p>
                    <p className="font-bold">{getSectionName(student.sectionId)}</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2">
                    <p className="opacity-70">رقم الكشف</p>
                    <p className="font-bold">{student.rollNo}</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2">
                    <p className="opacity-70">الرقم الأكاديمي</p>
                    <p className="font-bold font-mono text-amber-400">{student.regNo}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Column 2: Marks Input ── */}
          <div className="school-card">
            <h3 className="font-bold text-[#0f2744] mb-4 text-sm border-b pb-2">📊 الدرجات — النموذج الرسمي اليمني</h3>

            {/* Yemen Certificate Table */}
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#0f2744] text-white">
                    <th className="border border-[#1a3a5c] px-3 py-2.5 text-right font-semibold">نوع الدرجة</th>
                    <th className="border border-[#1a3a5c] px-3 py-2.5 text-center font-semibold">الحد الأقصى</th>
                    <th className="border border-[#1a3a5c] px-3 py-2.5 text-center font-semibold">الدرجة المدخلة</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: 'wajibat', label: 'واجبات', max: 20, desc: 'درجة الواجبات المنزلية', icon: '📚' },
                    { key: 'muwazaba', label: 'مواظبة', max: 20, desc: 'درجة المواظبة والانتظام', icon: '✅' },
                    { key: 'shafawi', label: 'شفوي', max: 20, desc: 'درجة الاختبار الشفوي', icon: '🗣️' },
                    { key: 'tahriri', label: 'تحريري', max: 40, desc: 'درجة الاختبار التحريري', icon: '✍️' },
                  ].map((f, i) => (
                    <tr key={f.key} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border border-gray-200 px-3 py-2">
                        <p className="font-bold text-[#0f2744]">{f.icon} {f.label}</p>
                        <p className="text-gray-400 text-xs">{f.desc}</p>
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-center">
                        <span className="font-black text-[#0f2744]">{f.max}</span>
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-center">
                        <input
                          type="number"
                          name={f.key}
                          value={(form as Record<string, number>)[f.key] || ''}
                          onChange={handleChange}
                          className={`w-20 px-2 py-1.5 border-2 rounded-lg text-center font-black text-base outline-none focus:ring-2 focus:ring-amber-400 transition-all ${
                            ((form as Record<string, number>)[f.key] || 0) > f.max
                              ? 'border-red-400 text-red-600'
                              : 'border-gray-300 text-[#0f2744]'
                          }`}
                          min="0"
                          max={f.max}
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: finalScore >= 50 ? '#15803d' : '#dc2626' }}>
                    <td className="border border-gray-300 px-3 py-3 text-white font-black text-sm">المجموع النهائي</td>
                    <td className="border border-gray-300 px-3 py-3 text-center text-white font-black">100</td>
                    <td className="border border-gray-300 px-3 py-3 text-center text-white font-black text-xl">{finalScore}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Progress bars */}
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">التحريري (40)</span>
                  <span className="font-bold text-[#0f2744]">{form.tahriri}/40</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${tahririPct}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">واجبات + مواظبة + شفوي (60)</span>
                  <span className="font-bold text-[#0f2744]">{form.wajibat + form.muwazaba + form.shafawi}/60</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full transition-all" style={{ width: `${otherPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* ── Column 3: Result Preview ── */}
          <div className="space-y-4">
            <div className={`rounded-2xl p-6 text-white text-center shadow-lg ${finalScore >= 50 ? 'bg-gradient-to-br from-green-600 to-green-800' : finalScore > 0 ? 'bg-gradient-to-br from-red-600 to-red-800' : 'bg-gradient-to-br from-gray-500 to-gray-700'}`}>
              <p className="text-sm opacity-90 mb-1">🏆 المجموع النهائي</p>
              <p className="text-7xl font-black mb-2">{finalScore}</p>
              <p className="text-sm opacity-80">من 100 درجة</p>
              {finalScore > 0 && (
                <div className={`mt-4 inline-block px-5 py-2 rounded-xl text-sm font-black ${gradeInfo.color}`}>
                  {gradeInfo.label}
                </div>
              )}
              {finalScore > 0 && (
                <p className="mt-3 text-base font-black">
                  {finalScore >= 50 ? '✅ ناجح' : '❌ راسب'}
                </p>
              )}
            </div>

            {/* Quick breakdown */}
            {finalScore > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <h4 className="font-bold text-[#0f2744] text-xs mb-3">📋 تفصيل الدرجات</h4>
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'واجبات', value: form.wajibat, max: 20 },
                    { label: 'مواظبة', value: form.muwazaba, max: 20 },
                    { label: 'شفوي', value: form.shafawi, max: 20 },
                    { label: 'تحريري', value: form.tahriri, max: 40 },
                  ].map(f => (
                    <div key={f.label} className="flex items-center justify-between">
                      <span className="text-gray-600">{f.label}</span>
                      <span className={`font-black ${f.value > f.max ? 'text-red-600' : 'text-[#0f2744]'}`}>{f.value}/{f.max}</span>
                    </div>
                  ))}
                  <div className="border-t pt-2 flex items-center justify-between">
                    <span className="font-bold text-[#0f2744]">المجموع</span>
                    <span className={`font-black text-base ${finalScore >= 50 ? 'text-green-700' : 'text-red-600'}`}>{finalScore}/100</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">النسبة</span>
                    <span className="font-bold">{finalScore}%</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <button type="submit" disabled={loading || !form.studentId || !form.subjectId} className="btn-success w-full py-4 text-base">
                {loading ? '⏳ جاري الحفظ...' : '💾 حفظ الدرجات'}
              </button>
              <button type="button" onClick={() => { setForm(empty); setStudent(null); setSearchInput(''); }} className="btn-secondary w-full py-3">
                🔄 مسح وإعادة ضبط
              </button>
              <button type="button" onClick={() => navigate('/marks/certificate')} className="btn-primary w-full py-3">
                🎓 إصدار الشهادة
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddMark;
