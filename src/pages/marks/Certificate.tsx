import React, { useEffect, useState } from 'react';
import { getStudentsDB, getMarksDB, getSubjectsDB, getGradesDB, getSectionsDB, getAttendanceDB } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { Student, StudentMark, Subject, Grade, Section, AttendanceRecord } from '@/types';
import { getTodayDate } from '@/lib/utils';
import { SCHOOL_FULL_NAME, DEVELOPER } from '@/constants';

// ══════════════════════════════════════════════════════════════════
// 🎓 CERTIFICATE PAGE — Exact match to Yemeni official certificate
// Columns: واجبات(20) | مواظبة(20) | شفوي(20) | تحريري(40) | المجموع(100)
// Clean @media print — only certificate prints, nothing else
// Date range: 2001 — 2040
// ══════════════════════════════════════════════════════════════════

const getGradeLabel = (score: number) => {
  if (score >= 95) return 'ممتاز +';
  if (score >= 90) return 'ممتاز';
  if (score >= 85) return 'جيد جداً +';
  if (score >= 80) return 'جيد جداً';
  if (score >= 75) return 'جيد +';
  if (score >= 70) return 'جيد';
  if (score >= 65) return 'مقبول +';
  if (score >= 60) return 'مقبول';
  if (score >= 50) return 'ضعيف';
  return 'راسب';
};

// Generate academic years from 2001/2002 to 2039/2040
const generateYears = () => {
  const years: string[] = [];
  for (let y = 2001; y <= 2039; y++) {
    years.push(`${y}/${y + 1}`);
  }
  return years.reverse(); // newest first
};

const ALL_YEARS = generateYears();

interface ActivityData {
  sports_score: number;
  uniform_score: number;
  lineup_score: number;
  broadcast_score: number;
  absent_excused: number;
  absent_unexcused: number;
  total_present: number;
}

const Certificate: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [studentId, setStudentId] = useState('');
  const [examType, setExamType] = useState('midterm');
  const [examMonth, setExamMonth] = useState('');
  const [year, setYear] = useState('2024/2025');
  const [student, setStudent] = useState<Student | null>(null);
  const [marks, setMarks] = useState<StudentMark[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [activity, setActivity] = useState<ActivityData>({
    sports_score: 0, uniform_score: 0, lineup_score: 0, broadcast_score: 0,
    absent_excused: 0, absent_unexcused: 0, total_present: 0
  });
  const [rankInClass, setRankInClass] = useState(1);
  const [classSize, setClassSize] = useState(0);
  const [allStudentRanks, setAllStudentRanks] = useState<{ studentId: string; total: number; rank: number }[]>([]);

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
    if (searchInput.length >= 1) {
      const q = searchInput.toLowerCase();
      setFilteredStudents(students.filter(s =>
        `${s.firstName} ${s.lastName} ${s.regNo} ${s.rollNo}`.toLowerCase().includes(q)
      ));
    } else {
      setFilteredStudents(students);
    }
  }, [searchInput, students]);

  const calculateClassRanks = async (gradeId: string, sectionId: string) => {
    const classStudents = students.filter(st => st.gradeId === gradeId && st.sectionId === sectionId);
    setClassSize(classStudents.length);

    if (classStudents.length === 0) return;

    // Get all marks for class students
    const allMarksPromises = classStudents.map(st => getMarksDB(st.id, examType, year));
    const allMarks = await Promise.all(allMarksPromises);

    const totals = classStudents.map((st, idx) => ({
      studentId: st.id,
      total: allMarks[idx].reduce((sum, m) => {
        const cols = m.classwork + (m.attendanceScore || 0) + (m.activityScore || 0) + m.examScore;
        return sum + cols;
      }, 0),
    }));

    // Sort descending for ranking
    totals.sort((a, b) => b.total - a.total);
    const ranks = totals.map((t, i) => ({ ...t, rank: i + 1 }));
    setAllStudentRanks(ranks);

    const myRank = ranks.find(r => r.studentId === studentId);
    if (myRank) setRankInClass(myRank.rank);
  };

  const handleGenerate = async () => {
    if (!studentId) return;
    setLoading(true);
    const s = students.find(st => st.id === studentId);
    setStudent(s || null);

    const [m, att, actData] = await Promise.all([
      getMarksDB(studentId, examType, year),
      getAttendanceDB(undefined, studentId),
      supabase.from('student_activities')
        .select('*')
        .eq('student_id', studentId)
        .eq('academic_year', year)
        .eq('exam_type', examType)
        .maybeSingle()
    ]);

    setMarks(m);

    if (actData.data) {
      setActivity({
        sports_score: actData.data.sports_score || 0,
        uniform_score: actData.data.uniform_score || 0,
        lineup_score: actData.data.lineup_score || 0,
        broadcast_score: actData.data.broadcast_score || 0,
        absent_excused: actData.data.absent_excused || 0,
        absent_unexcused: actData.data.absent_unexcused || 0,
        total_present: actData.data.total_present || att.filter(a => a.status === 'present').length,
      });
    } else {
      const present = att.filter(a => a.status === 'present').length;
      const excused = att.filter(a => a.status === 'excused').length;
      const absent = att.filter(a => a.status === 'absent').length;
      setActivity(prev => ({ ...prev, total_present: present, absent_excused: excused, absent_unexcused: absent }));
    }

    if (s?.gradeId) await calculateClassRanks(s.gradeId, s.sectionId);

    setSearched(true);
    setLoading(false);
    setTimeout(() => {
      document.getElementById('certificate-body')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const saveActivity = async () => {
    if (!studentId) return;
    await supabase.from('student_activities').upsert({
      student_id: studentId,
      academic_year: year,
      exam_type: examType,
      exam_month: examMonth || null,
      sports_score: activity.sports_score,
      uniform_score: activity.uniform_score,
      lineup_score: activity.lineup_score,
      broadcast_score: activity.broadcast_score,
      absent_excused: activity.absent_excused,
      absent_unexcused: activity.absent_unexcused,
      total_present: activity.total_present,
    }, { onConflict: 'student_id,academic_year,exam_type' });
  };

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || '-';
  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';

  const getMarkCols = (m: StudentMark) => {
    const wajibat = m.classwork || 0;
    const muwazaba = m.attendanceScore || 0;
    const shafawi = m.activityScore || 0;
    const tahriri = m.examScore || 0;
    const total = wajibat + muwazaba + shafawi + tahriri;
    return { wajibat, muwazaba, shafawi, tahriri, total };
  };

  const totalScore = marks.reduce((sum, m) => sum + getMarkCols(m).total, 0);
  const maxScore = marks.length * 100;
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const average = marks.length ? (totalScore / marks.length).toFixed(1) : '0';
  const passed = parseFloat(average) >= 50;
  const rankLabel = rankInClass === 1 ? 'الأول' : rankInClass === 2 ? 'الثاني' : rankInClass === 3 ? 'الثالث' : `${rankInClass}`;

  return (
    <>
      {/* ── Print styles injected into head ── */}
      <style>{`
        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body > * { display: none !important; }
          #certificate-print-root { display: block !important; position: fixed; top: 0; left: 0; width: 100%; z-index: 99999; }
          .no-print, nav, header, aside, .school-sidebar { display: none !important; }
          #certificate-body { display: block !important; }
          @page { size: A4; margin: 8mm; }
        }
      `}</style>

      <div dir="rtl">
        <div className="page-title">🎓 إصدار شهادات الطلاب — النموذج الرسمي اليمني</div>

        {/* Controls */}
        <div className="school-card mb-6 no-print">
          <div className="section-header -mx-6 -mt-6 mb-6 px-6 py-4 rounded-t-xl">
            <h3 className="font-bold text-white">🔍 اختر الطالب ونوع الاختبار</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="form-label">🔍 بحث باسم الطالب أو الرقم</label>
              <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)} className="form-input mb-2" placeholder="اكتب اسم أو رقم الطالب..." />
              <select value={studentId} onChange={e => setStudentId(e.target.value)} className="form-input" size={Math.min(6, filteredStudents.length + 1)}>
                <option value="">-- اختر الطالب ({filteredStudents.length}) --</option>
                {filteredStudents.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.firstName} {s.lastName} — {s.regNo} — {getGradeName(s.gradeId)} — {getSectionName(s.sectionId)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-3">
              <div>
                <label className="form-label">نوع الاختبار</label>
                <select value={examType} onChange={e => setExamType(e.target.value)} className="form-input">
                  <option value="monthly">شهري</option>
                  <option value="midterm">نصف سنوي</option>
                  <option value="final">نهائي / سنوي</option>
                </select>
              </div>
              <div>
                <label className="form-label">اسم الشهر / الفترة</label>
                <input type="text" value={examMonth} onChange={e => setExamMonth(e.target.value)} className="form-input" placeholder="مثال: نوفمبر، مارس..." />
              </div>
              <div>
                <label className="form-label">السنة الدراسية (2001 — 2040)</label>
                <select value={year} onChange={e => setYear(e.target.value)} className="form-input">
                  {ALL_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Activity/Attendance Input */}
          {studentId && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h4 className="font-bold text-[#0f2744] text-sm mb-3">📋 بيانات الحضور والأنشطة (يُدخلها المالك)</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { key: 'total_present', label: '✅ أيام الحضور', max: 300 },
                  { key: 'absent_excused', label: '📋 غياب بعذر', max: 100 },
                  { key: 'absent_unexcused', label: '❌ غياب بدون عذر', max: 100 },
                  { key: 'sports_score', label: '⚽ الرياضة', max: 20 },
                  { key: 'uniform_score', label: '👔 الزي المدرسي', max: 20 },
                  { key: 'lineup_score', label: '🚶 الطابور', max: 20 },
                  { key: 'broadcast_score', label: '📻 الإذاعة', max: 20 },
                  { key: 'rankInClass', label: `🏆 الترتيب (من ${classSize || '?'})`, max: classSize || 100 },
                ].map(field => (
                  <div key={field.key}>
                    <label className="form-label text-xs">{field.label}</label>
                    <input
                      type="number"
                      value={field.key === 'rankInClass' ? rankInClass : (activity as Record<string, number>)[field.key] || 0}
                      onChange={e => {
                        const v = parseInt(e.target.value) || 0;
                        if (field.key === 'rankInClass') setRankInClass(v);
                        else setActivity(prev => ({ ...prev, [field.key]: v }));
                      }}
                      className="form-input text-sm"
                      min="0" max={field.max}
                    />
                  </div>
                ))}
              </div>
              <button onClick={saveActivity} className="mt-3 px-4 py-2 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700">
                💾 حفظ بيانات الأنشطة
              </button>
            </div>
          )}

          <div className="flex gap-3 mt-4">
            <button onClick={handleGenerate} disabled={loading || !studentId} className="btn-primary py-3 px-8">
              {loading ? '⏳ جاري الإنشاء...' : '🎓 إنشاء الشهادة'}
            </button>
            {searched && marks.length > 0 && (
              <button onClick={() => window.print()} className="btn-success py-3 px-8">
                🖨️ طباعة الشهادة
              </button>
            )}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* 🎓 CERTIFICATE — Official Yemeni Style               */}
        {/* ═══════════════════════════════════════════════════════ */}
        {searched && student && (
          <div id="certificate-body" id="certificate-print-root" className="print-area">
            <div
              className="bg-white max-w-4xl mx-auto shadow-2xl print:shadow-none"
              style={{
                border: '3px solid #555',
                fontFamily: "'Cairo', 'Tajawal', sans-serif",
                fontSize: '12px',
              }}
            >
              {/* ── Top Header ── */}
              <div style={{ background: '#f5f5f5', borderBottom: '2px solid #555', padding: '8px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  {/* Left English */}
                  <div style={{ textAlign: 'left', fontSize: '9px', color: '#555', lineHeight: 1.4 }}>
                    <p>Republic of Yemen</p>
                    <p>Ministry of Education</p>
                    <p>Directorate of Qa'tabah</p>
                    <p>Al-Dhali' Governorate</p>
                  </div>
                  {/* Center: Palestine flag + Eagle */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, padding: '0 12px' }}>
                    {/* Palestine solidarity */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', background: '#000', padding: '3px 10px', borderRadius: '4px' }}>
                      <span style={{ fontSize: '12px' }}>🇵🇸</span>
                      <span style={{ color: '#4ade80', fontSize: '9px', fontWeight: 'bold' }}>فلسطين إسلامية — قضيتنا وهويتنا</span>
                    </div>
                    {/* Yemen emblem */}
                    <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg viewBox="0 0 100 100" style={{ width: '50px', height: '50px' }}>
                        <ellipse cx="50" cy="58" rx="30" ry="24" fill="#8B0000" />
                        <polygon points="50,8 34,32 50,26 66,32" fill="#8B0000" />
                        <circle cx="50" cy="55" r="11" fill="#FFD700" />
                        <polygon points="50,47 47,55 50,52 53,55" fill="#006400" />
                        <line x1="20" y1="58" x2="12" y2="70" stroke="#8B0000" strokeWidth="3.5" />
                        <line x1="80" y1="58" x2="88" y2="70" stroke="#8B0000" strokeWidth="3.5" />
                      </svg>
                    </div>
                    <div style={{ textAlign: 'center', fontSize: '9px', color: '#333', lineHeight: 1.3, marginTop: '2px' }}>
                      <p style={{ fontWeight: '900' }}>الجمهورية اليمنية</p>
                      <p>وزارة التربية والتعليم والبحث العلمي</p>
                      <p>إدارة التربية — محافظة الضالع</p>
                    </div>
                  </div>
                  {/* Right Arabic */}
                  <div style={{ textAlign: 'right', fontSize: '10px', color: '#333', lineHeight: 1.5 }}>
                    <p style={{ fontWeight: '900', fontSize: '12px' }}>{SCHOOL_FULL_NAME}</p>
                    <p>محافظة الضالع — مديرية قعطبة</p>
                    <p>ناحية بلاد العود — قرية عزاب</p>
                    <p style={{ fontSize: '9px', color: '#777' }}>برمجة: {DEVELOPER.name}</p>
                  </div>
                </div>
              </div>

              {/* ── School Name Banner ── */}
              <div style={{ background: '#0f2744', color: 'white', textAlign: 'center', padding: '6px 14px', borderBottom: '2px solid #555' }}>
                <p style={{ fontWeight: '900', fontSize: '15px', letterSpacing: '1px' }}>{SCHOOL_FULL_NAME}</p>
              </div>

              {/* ── Exam Title ── */}
              <div style={{ background: '#e8f4e8', borderBottom: '1px solid #999', padding: '5px 14px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td style={{ fontSize: '11px', fontWeight: 'bold', color: '#0f2744' }}>
                        نتيجة امتحان {examType === 'monthly' ? 'شهر' : examType === 'midterm' ? 'نصف السنة' : 'نهاية السنة'}:
                        <span style={{ color: '#8B0000', marginRight: '4px', fontWeight: '900' }}> {examMonth || ''}</span>
                      </td>
                      <td style={{ textAlign: 'center', fontSize: '11px', fontWeight: 'bold', color: '#0f2744' }}>
                        للصف: <span style={{ color: '#8B0000' }}>{getGradeName(student.gradeId)}</span>
                      </td>
                      <td style={{ textAlign: 'center', fontSize: '11px', fontWeight: 'bold', color: '#0f2744' }}>
                        الشعبة / <span style={{ color: '#8B0000' }}>{getSectionName(student.sectionId)}</span>
                      </td>
                      <td style={{ textAlign: 'left', fontSize: '11px', fontWeight: 'bold', color: '#0f2744' }}>
                        للعام الدراسي: <span style={{ color: '#8B0000' }}>{year}</span>م
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* ── Student Identity ── */}
              <div style={{ background: '#fffde7', borderBottom: '2px solid #999', padding: '5px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: '13px', fontWeight: '900', color: '#0f2744' }}>
                  الرقم / <span style={{ color: '#8B0000', fontSize: '15px' }}>{student.rollNo}</span>
                </div>
                <div style={{ fontSize: '13px', fontWeight: '900', color: '#0f2744', textAlign: 'center', flex: 1, padding: '0 16px' }}>
                  الطالب / <span style={{ color: '#8B0000', fontSize: '14px' }}>{student.firstName} {student.lastName} {student.fatherName}</span>
                </div>
                <div style={{ fontSize: '10px', color: '#555' }}>
                  الرقم الأكاديمي: <span style={{ fontWeight: 'bold', color: '#0f2744', fontFamily: 'monospace' }}>{student.regNo}</span>
                </div>
              </div>

              {/* ── Marks Table ── */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <thead>
                    <tr style={{ background: '#0f2744', color: 'white' }}>
                      <th style={{ border: '1px solid #666', padding: '6px 3px', width: '26px', textAlign: 'center' }}>م</th>
                      <th style={{ border: '1px solid #666', padding: '6px 8px', minWidth: '110px', textAlign: 'right' }}>المادة</th>
                      <th style={{ border: '1px solid #666', padding: '6px 3px', width: '46px', textAlign: 'center' }}>واجبات<br/><span style={{ fontSize: '10px' }}>20</span></th>
                      <th style={{ border: '1px solid #666', padding: '6px 3px', width: '46px', textAlign: 'center' }}>مواظبة<br/><span style={{ fontSize: '10px' }}>20</span></th>
                      <th style={{ border: '1px solid #666', padding: '6px 3px', width: '46px', textAlign: 'center' }}>شفوي<br/><span style={{ fontSize: '10px' }}>20</span></th>
                      <th style={{ border: '1px solid #666', padding: '6px 3px', width: '46px', textAlign: 'center' }}>تحريري<br/><span style={{ fontSize: '10px' }}>40</span></th>
                      <th style={{ border: '1px solid #666', padding: '6px 3px', width: '56px', textAlign: 'center', background: '#1a3a5c' }}>المجموع<br/><span style={{ fontSize: '10px' }}>100</span></th>
                      <th style={{ border: '1px solid #666', padding: '6px 3px', width: '60px', textAlign: 'center' }}>التقدير</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                          لا توجد درجات مسجلة لهذا الطالب في هذا الاختبار
                        </td>
                      </tr>
                    ) : (
                      marks.map((m, i) => {
                        const cols = getMarkCols(m);
                        return (
                          <tr key={m.id} style={{ background: i % 2 === 0 ? 'white' : '#f9fafb' }}>
                            <td style={{ border: '1px solid #ccc', padding: '5px 3px', textAlign: 'center', color: '#888' }}>{i + 1}</td>
                            <td style={{ border: '1px solid #ccc', padding: '5px 8px', fontWeight: '700', color: '#0f2744' }}>{getSubjectName(m.subjectId)}</td>
                            <td style={{ border: '1px solid #ccc', padding: '5px 3px', textAlign: 'center' }}>{cols.wajibat}</td>
                            <td style={{ border: '1px solid #ccc', padding: '5px 3px', textAlign: 'center' }}>{cols.muwazaba}</td>
                            <td style={{ border: '1px solid #ccc', padding: '5px 3px', textAlign: 'center' }}>{cols.shafawi}</td>
                            <td style={{ border: '1px solid #ccc', padding: '5px 3px', textAlign: 'center' }}>{cols.tahriri}</td>
                            <td style={{
                              border: '1px solid #ccc', padding: '5px 3px', textAlign: 'center',
                              fontWeight: '900', fontSize: '14px',
                              color: cols.total >= 50 ? '#15803d' : '#dc2626',
                              background: cols.total >= 90 ? '#dcfce7' : cols.total < 50 ? '#fef2f2' : 'transparent'
                            }}>
                              {cols.total}
                            </td>
                            <td style={{ border: '1px solid #ccc', padding: '5px 3px', textAlign: 'center', fontWeight: '600', fontSize: '11px' }}>
                              {getGradeLabel(cols.total)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* ── Summary Row ── */}
              {marks.length > 0 && (
                <div style={{ borderTop: '2px solid #555', background: '#e8edf5' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                    <tbody>
                      <tr>
                        <td style={{ border: '1px solid #aaa', padding: '6px 8px', fontWeight: 'bold', color: '#0f2744', textAlign: 'center', background: '#dce3f0' }}>النتيجة</td>
                        <td style={{ border: '1px solid #aaa', padding: '6px', fontWeight: '900', fontSize: '13px', textAlign: 'center', color: passed ? '#15803d' : '#dc2626' }}>
                          {passed ? 'ناجح' : 'راسب'}
                        </td>
                        <td style={{ border: '1px solid #aaa', padding: '6px 8px', fontWeight: 'bold', color: '#0f2744', textAlign: 'center', background: '#dce3f0' }}>المجموع</td>
                        <td style={{ border: '1px solid #aaa', padding: '6px', fontWeight: '900', fontSize: '16px', textAlign: 'center', color: '#8B0000' }}>
                          {totalScore}
                        </td>
                        <td style={{ border: '1px solid #aaa', padding: '6px 8px', fontWeight: 'bold', color: '#0f2744', textAlign: 'center', background: '#dce3f0' }}>النسبة</td>
                        <td style={{ border: '1px solid #aaa', padding: '6px', fontWeight: '900', fontSize: '13px', textAlign: 'center', color: '#1a3a5c' }}>
                          % {percentage}
                        </td>
                        <td style={{ border: '1px solid #aaa', padding: '6px 8px', fontWeight: 'bold', color: '#0f2744', textAlign: 'center', background: '#dce3f0' }}>التقدير</td>
                        <td style={{ border: '1px solid #aaa', padding: '6px', fontWeight: '900', fontSize: '12px', textAlign: 'center', color: '#0f2744' }}>
                          {getGradeLabel(parseFloat(average))}
                        </td>
                        <td style={{ border: '1px solid #aaa', padding: '6px 8px', fontWeight: 'bold', color: '#0f2744', textAlign: 'center', background: '#dce3f0' }}>الترتيب</td>
                        <td style={{ border: '1px solid #aaa', padding: '6px', fontWeight: '900', fontSize: '14px', textAlign: 'center', color: '#8B0000' }}>
                          {rankLabel}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* ── Activities Section ── */}
              <div style={{ borderTop: '2px solid #555', background: '#fff8e1', padding: '8px 14px' }}>
                <p style={{ fontWeight: '900', fontSize: '11px', color: '#0f2744', marginBottom: '6px' }}>الأنشطة</p>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', fontWeight: 'bold', color: '#0f2744', background: '#f0f0f0' }}>الحضور</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'center', fontWeight: '700' }}>{activity.total_present}</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', fontWeight: 'bold', color: '#0f2744', background: '#f0f0f0' }}>الرياضة</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'center' }}>{activity.sports_score}</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', fontWeight: 'bold', color: '#0f2744', background: '#f0f0f0' }}>الزي</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'center' }}>{activity.uniform_score}</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', fontWeight: 'bold', color: '#0f2744', background: '#f0f0f0' }}>الطابور</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'center' }}>{activity.lineup_score}</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', fontWeight: 'bold', color: '#0f2744', background: '#f0f0f0' }}>الإذاعة</td>
                      <td style={{ border: '1px solid #ccc', padding: '4px 6px', textAlign: 'center' }}>{activity.broadcast_score}</td>
                    </tr>
                    <tr>
                      <td colSpan={2} style={{ border: '1px solid #ccc', padding: '4px 6px', fontWeight: 'bold', color: '#dc2626' }}>
                        غياب بعذر: {activity.absent_excused}
                      </td>
                      <td colSpan={2} style={{ border: '1px solid #ccc', padding: '4px 6px', fontWeight: 'bold', color: '#dc2626' }}>
                        غياب بدون عذر: {activity.absent_unexcused}
                      </td>
                      <td colSpan={6} style={{ border: '1px solid #ccc', padding: '4px 6px' }}>
                        <span style={{ fontWeight: 'bold', color: '#0f2744', marginLeft: '16px' }}>التقدير:</span>
                        <span style={{ fontWeight: '900', color: '#0f2744' }}> {getGradeLabel(parseFloat(average))}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* ── Signatures ── */}
              <div style={{ borderTop: '2px solid #555', padding: '10px 14px', background: 'white' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <tbody>
                    <tr>
                      <td style={{ width: '50%', verticalAlign: 'top', paddingLeft: '16px' }}>
                        <p style={{ fontWeight: 'bold', color: '#0f2744', marginBottom: '22px' }}>ملاحظات زائد الصف</p>
                        <p style={{ borderTop: '1px solid #444', paddingTop: '4px', color: '#777' }}>التوقيع / ......</p>
                      </td>
                      <td style={{ width: '50%', verticalAlign: 'top' }}>
                        <p style={{ fontWeight: 'bold', color: '#0f2744', marginBottom: '22px' }}>ملاحظات ولي الأمر</p>
                        <p style={{ borderTop: '1px solid #444', paddingTop: '4px', color: '#777' }}>التوقيع / ......</p>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div style={{ textAlign: 'center', marginTop: '10px', borderTop: '1px solid #ccc', paddingTop: '8px' }}>
                  <p style={{ fontWeight: '900', color: '#0f2744', fontSize: '12px' }}>إدارة المدرسة</p>
                </div>
              </div>

              {/* ── Footer ── */}
              <div style={{ borderTop: '2px solid #555', background: '#f5f5f5', padding: '4px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '9px', color: '#666' }}>
                <span>(*) تعني أن المادة لا تدخل بالمحل ولا بالمجموع</span>
                <span style={{ color: '#0f2744', fontWeight: '700' }}>طباعة: مدير النظام {getTodayDate()} م</span>
                <span>برمجة: {DEVELOPER.name}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Certificate;
