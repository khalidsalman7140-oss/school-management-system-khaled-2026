import React, { useState, useEffect } from 'react';
import { getStudentsDB, saveAttendanceDB, getAttendanceDB, getGradesDB, getSectionsDB } from '@/lib/db';
import { Student, AttendanceRecord, Grade, Section } from '@/types';
import { getTodayDate } from '@/lib/utils';
import { toast } from 'sonner';

// ══════════════════════════════════════════════════════════════════
// 🕒 ATTENDANCE PAGE — Daily attendance with auto-fill for each class
// Admin enters present/absent/late/excused per student
// ══════════════════════════════════════════════════════════════════

const Attendance: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [date, setDate] = useState(getTodayDate());
  const [gradeFilter, setGradeFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent' | 'late' | 'excused'>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [activeView, setActiveView] = useState<'entry' | 'summary'>('entry');

  useEffect(() => {
    Promise.all([getStudentsDB(), getGradesDB(), getSectionsDB()])
      .then(([s, g, sec]) => { setStudents(s); setGrades(g); setSections(sec); });
  }, []);

  const filtered = students.filter(s =>
    (!gradeFilter || s.gradeId === gradeFilter) &&
    (!sectionFilter || s.sectionId === sectionFilter)
  );

  // Load existing attendance when date or filters change
  useEffect(() => {
    if (!date || filtered.length === 0) return;
    setLoaded(false);
    getAttendanceDB(date).then(records => {
      const map: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {};
      const notesMap: Record<string, string> = {};
      records.forEach(r => {
        map[r.studentId] = r.status;
        if (r.notes) notesMap[r.studentId] = r.notes;
      });
      // Default: mark all filtered students as present (if not already set)
      filtered.forEach(s => {
        if (!map[s.id]) map[s.id] = 'present';
      });
      setAttendance(map);
      setNotes(notesMap);
      setLoaded(true);
    });
  }, [date, gradeFilter, sectionFilter, students]);

  const getGradeName = (id: string) => grades.find(g => g.id === id)?.name || '-';
  const getSectionName = (id: string) => sections.find(s => s.id === id)?.name || '-';

  const setAllStatus = (status: 'present' | 'absent') => {
    const map: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {};
    filtered.forEach(s => { map[s.id] = status; });
    setAttendance(prev => ({ ...prev, ...map }));
  };

  const handleSave = async () => {
    if (filtered.length === 0) { toast.error('اختر صفاً أولاً'); return; }
    setSaving(true);
    try {
      await Promise.all(
        filtered.map(s =>
          saveAttendanceDB({
            studentId: s.id,
            date,
            status: attendance[s.id] || 'present',
            period: '',
            notes: notes[s.id] || '',
          })
        )
      );
      toast.success(`✅ تم حفظ كشف حضور ${filtered.length} طالب ليوم ${date}`);
    } catch {
      toast.error('حدث خطأ في الحفظ');
    }
    setSaving(false);
  };

  const counts = {
    present: filtered.filter(s => attendance[s.id] === 'present').length,
    absent: filtered.filter(s => attendance[s.id] === 'absent').length,
    late: filtered.filter(s => attendance[s.id] === 'late').length,
    excused: filtered.filter(s => attendance[s.id] === 'excused').length,
  };

  const statusConfig = {
    present: { label: 'حاضر', emoji: '✅', active: 'bg-green-600 text-white border-green-600', inactive: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' },
    absent: { label: 'غائب', emoji: '❌', active: 'bg-red-600 text-white border-red-600', inactive: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' },
    late: { label: 'متأخر', emoji: '⏰', active: 'bg-amber-500 text-white border-amber-500', inactive: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' },
    excused: { label: 'معذور', emoji: '📋', active: 'bg-blue-600 text-white border-blue-600', inactive: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="page-title mb-0">🕒 الحضور والغياب</div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveView('entry')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeView === 'entry' ? 'bg-[#0f2744] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            📝 إدخال الكشف
          </button>
          <button
            onClick={() => setActiveView('summary')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeView === 'summary' ? 'bg-[#0f2744] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            📊 ملخص الحضور
          </button>
        </div>
      </div>

      {activeView === 'entry' && (
        <>
          {/* Filters */}
          <div className="school-card mb-5">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="form-label">📅 تاريخ اليوم</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="form-input" max={getTodayDate()} />
              </div>
              <div>
                <label className="form-label">الصف الدراسي</label>
                <select value={gradeFilter} onChange={e => { setGradeFilter(e.target.value); setSectionFilter(''); }} className="form-input">
                  <option value="">-- كل الصفوف --</option>
                  {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">الشعبة</label>
                <select value={sectionFilter} onChange={e => setSectionFilter(e.target.value)} className="form-input">
                  <option value="">-- كل الشعب --</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="flex flex-col justify-end gap-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => setAllStatus('present')}
                    className="flex-1 py-2.5 bg-green-600 text-white rounded-xl text-sm font-bold hover:bg-green-700 transition-colors"
                  >
                    ✅ كل حاضر
                  </button>
                  <button
                    onClick={() => setAllStatus('absent')}
                    className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors"
                  >
                    ❌ كل غائب
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mb-5">
            {[
              { key: 'present', label: 'حاضر', color: 'from-green-600 to-green-800' },
              { key: 'absent', label: 'غائب', color: 'from-red-600 to-red-800' },
              { key: 'late', label: 'متأخر', color: 'from-amber-600 to-amber-800' },
              { key: 'excused', label: 'معذور', color: 'from-blue-600 to-blue-800' },
            ].map(({ key, label, color }) => (
              <div key={key} className={`bg-gradient-to-br ${color} text-white rounded-xl p-4 text-center`}>
                <p className="text-2xl font-black">{counts[key as keyof typeof counts]}</p>
                <p className="text-xs font-semibold mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="school-card overflow-hidden p-0">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div>
                <p className="font-bold text-[#0f2744] text-sm">
                  كشف الحضور — {date}
                  {gradeFilter && ` — ${getGradeName(gradeFilter)}`}
                  {sectionFilter && ` — ${getSectionName(sectionFilter)}`}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{filtered.length} طالب</p>
              </div>
              <button
                onClick={handleSave}
                disabled={saving || filtered.length === 0}
                className="btn-success"
              >
                {saving ? '⏳ جاري الحفظ...' : `💾 حفظ الكشف (${filtered.length})`}
              </button>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-5xl mb-3">👥</p>
                <p className="font-semibold">اختر صفاً لعرض قائمة الطلاب</p>
                <p className="text-sm mt-1">حدد الصف الدراسي والشعبة من الفلاتر أعلاه</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#0f2744] text-white">
                      <th className="px-3 py-3 text-right">#</th>
                      <th className="px-3 py-3 text-right">الطالب</th>
                      <th className="px-3 py-3 text-center w-32">رقم الكشف</th>
                      <th className="px-3 py-3 text-center">الحالة</th>
                      <th className="px-3 py-3 text-right w-48">ملاحظة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s, i) => (
                      <tr key={s.id} className={`${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} border-b border-gray-100`}>
                        <td className="px-3 py-2.5 text-gray-400 text-xs">{i + 1}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            {s.profilePhoto ? (
                              <img src={s.profilePhoto} alt={s.firstName} className="w-8 h-8 rounded-full object-cover border border-gray-200 flex-shrink-0" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#0f2744] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                {s.firstName?.charAt(0)}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-[#0f2744] text-sm">{s.firstName} {s.lastName}</p>
                              <p className="text-xs text-gray-400 font-mono">{s.regNo}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span className="font-mono font-bold text-amber-600">{s.rollNo}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex justify-center gap-1">
                            {(Object.keys(statusConfig) as Array<keyof typeof statusConfig>).map(status => (
                              <button
                                key={status}
                                onClick={() => setAttendance(prev => ({ ...prev, [s.id]: status }))}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${attendance[s.id] === status ? statusConfig[status].active : statusConfig[status].inactive}`}
                                title={statusConfig[status].label}
                              >
                                <span className="hidden sm:inline">{statusConfig[status].emoji} </span>
                                {statusConfig[status].label}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={notes[s.id] || ''}
                            onChange={e => setNotes(prev => ({ ...prev, [s.id]: e.target.value }))}
                            className="w-full px-2 py-1 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                            placeholder="ملاحظة..."
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Save Footer */}
            {filtered.length > 0 && (
              <div className="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  ✅ حاضر: <strong className="text-green-700">{counts.present}</strong> &nbsp;|&nbsp;
                  ❌ غائب: <strong className="text-red-700">{counts.absent}</strong> &nbsp;|&nbsp;
                  ⏰ متأخر: <strong className="text-amber-700">{counts.late}</strong> &nbsp;|&nbsp;
                  📋 معذور: <strong className="text-blue-700">{counts.excused}</strong>
                </p>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-success text-sm"
                >
                  {saving ? '⏳...' : '💾 حفظ الكشف'}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {activeView === 'summary' && (
        <SummaryView students={students} grades={grades} sections={sections} />
      )}
    </div>
  );
};

// ── Summary View: Per-student attendance stats ──
const SummaryView: React.FC<{ students: Student[]; grades: Grade[]; sections: Section[] }> = ({
  students, grades, sections,
}) => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [gradeF, setGradeF] = useState('');

  useEffect(() => {
    setLoading(true);
    getAttendanceDB().then(r => { setRecords(r); setLoading(false); });
  }, []);

  const filtered = students.filter(s => !gradeF || s.gradeId === gradeF);

  const getStudentStats = (id: string) => {
    const sr = records.filter(r => r.studentId === id);
    return {
      total: sr.length,
      present: sr.filter(r => r.status === 'present').length,
      absent: sr.filter(r => r.status === 'absent').length,
      late: sr.filter(r => r.status === 'late').length,
      excused: sr.filter(r => r.status === 'excused').length,
      percent: sr.length > 0 ? Math.round((sr.filter(r => r.status === 'present').length / sr.length) * 100) : 0,
    };
  };

  return (
    <div>
      <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm mb-4">
        <select value={gradeF} onChange={e => setGradeF(e.target.value)} className="form-input max-w-xs">
          <option value="">-- كل الصفوف --</option>
          {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#0f2744] text-white">
              <tr>
                <th className="px-4 py-3 text-right">#</th>
                <th className="px-4 py-3 text-right">الطالب</th>
                <th className="px-4 py-3 text-center">الصف</th>
                <th className="px-4 py-3 text-center">إجمالي</th>
                <th className="px-4 py-3 text-center">✅ حاضر</th>
                <th className="px-4 py-3 text-center">❌ غائب</th>
                <th className="px-4 py-3 text-center">⏰ متأخر</th>
                <th className="px-4 py-3 text-center">نسبة الحضور</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => {
                const st = getStudentStats(s.id);
                return (
                  <tr key={s.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">{i + 1}</td>
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-[#0f2744]">{s.firstName} {s.lastName}</p>
                      <p className="text-xs text-gray-400 font-mono">{s.regNo}</p>
                    </td>
                    <td className="px-4 py-2.5 text-center text-xs text-gray-600">
                      {grades.find(g => g.id === s.gradeId)?.name || '-'}
                    </td>
                    <td className="px-4 py-2.5 text-center font-bold">{st.total}</td>
                    <td className="px-4 py-2.5 text-center text-green-700 font-bold">{st.present}</td>
                    <td className="px-4 py-2.5 text-center text-red-600 font-bold">{st.absent}</td>
                    <td className="px-4 py-2.5 text-center text-amber-600 font-bold">{st.late}</td>
                    <td className="px-4 py-2.5 text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${st.percent >= 75 ? 'bg-green-500' : st.percent >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${st.percent}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold ${st.percent >= 75 ? 'text-green-700' : st.percent >= 50 ? 'text-amber-700' : 'text-red-600'}`}>
                          {st.percent}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Attendance;
