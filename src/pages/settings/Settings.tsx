import React, { useState, useEffect } from 'react';
import { getGradesDB, getSectionsDB, getSubjectsDB, saveGradeDB, saveSectionDB, saveSubjectDB, deleteGradeDB, deleteSectionDB, deleteSubjectDB } from '@/lib/db';
import { Grade, Section, Subject } from '@/types';
import { toast } from 'sonner';

const Settings: React.FC = () => {
  const [tab, setTab] = useState<'grades' | 'sections' | 'subjects'>('grades');
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [newGrade, setNewGrade] = useState('');
  const [newGradeLevel, setNewGradeLevel] = useState(1);
  const [newSection, setNewSection] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const [g, s, sub] = await Promise.all([getGradesDB(), getSectionsDB(), getSubjectsDB()]);
    setGrades(g); setSections(s); setSubjects(sub);
  };
  useEffect(() => { load(); }, []);

  const addGrade = async () => {
    if (!newGrade.trim()) return;
    setLoading(true);
    try { await saveGradeDB(newGrade.trim(), newGradeLevel); setNewGrade(''); load(); toast.success('تمت الإضافة'); } catch { toast.error('خطأ'); } finally { setLoading(false); }
  };
  const addSection = async () => {
    if (!newSection.trim()) return;
    setLoading(true);
    try { await saveSectionDB(newSection.trim()); setNewSection(''); load(); toast.success('تمت الإضافة'); } catch { toast.error('خطأ'); } finally { setLoading(false); }
  };
  const addSubject = async () => {
    if (!newSubject.trim()) return;
    setLoading(true);
    try { await saveSubjectDB(newSubject.trim()); setNewSubject(''); load(); toast.success('تمت الإضافة'); } catch { toast.error('خطأ'); } finally { setLoading(false); }
  };
  const delGrade = async (id: string) => { if (!window.confirm('حذف هذا الصف؟')) return; try { await deleteGradeDB(id); load(); } catch { toast.error('لا يمكن الحذف - مرتبط ببيانات'); } };
  const delSection = async (id: string) => { if (!window.confirm('حذف هذه الشعبة؟')) return; try { await deleteSectionDB(id); load(); } catch { toast.error('لا يمكن الحذف'); } };
  const delSubject = async (id: string) => { if (!window.confirm('حذف هذه المادة؟')) return; try { await deleteSubjectDB(id); load(); } catch { toast.error('لا يمكن الحذف'); } };

  const tabs = [
    { id: 'grades', label: '🎓 الصفوف الدراسية', count: grades.length },
    { id: 'sections', label: '📚 الشعب الدراسية', count: sections.length },
    { id: 'subjects', label: '📝 المواد الدراسية', count: subjects.length },
  ];

  return (
    <div>
      <div className="page-title">⚙️ إعدادات النظام</div>
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${tab === t.id ? 'bg-[#0f2744] text-white shadow-md' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {tab === 'grades' && (
        <div className="school-card max-w-2xl">
          <h3 className="font-bold text-[#0f2744] mb-4">🎓 إدارة الصفوف الدراسية</h3>
          <div className="flex gap-2 mb-4">
            <input type="number" value={newGradeLevel} onChange={e => setNewGradeLevel(parseInt(e.target.value))} className="form-input w-20" placeholder="الرتبة" min="1" max="12" />
            <input type="text" value={newGrade} onChange={e => setNewGrade(e.target.value)} className="form-input flex-1" placeholder="اسم الصف الجديد" onKeyDown={e => e.key === 'Enter' && addGrade()} />
            <button onClick={addGrade} disabled={loading} className="btn-success whitespace-nowrap">➕ إضافة</button>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {grades.map(g => (
              <div key={g.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#0f2744] text-white text-xs flex items-center justify-center font-bold">{g.level}</span>
                  <span className="font-semibold">{g.name}</span>
                </div>
                <button onClick={() => delGrade(g.id)} className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded">🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'sections' && (
        <div className="school-card max-w-2xl">
          <h3 className="font-bold text-[#0f2744] mb-4">📚 إدارة الشعب الدراسية</h3>
          <div className="flex gap-2 mb-4">
            <input type="text" value={newSection} onChange={e => setNewSection(e.target.value)} className="form-input flex-1" placeholder="اسم الشعبة (مثال: شعبة أ)" onKeyDown={e => e.key === 'Enter' && addSection()} />
            <button onClick={addSection} disabled={loading} className="btn-success whitespace-nowrap">➕ إضافة</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {sections.map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <span className="font-semibold">{s.name}</span>
                <button onClick={() => delSection(s.id)} className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded">🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'subjects' && (
        <div className="school-card max-w-2xl">
          <h3 className="font-bold text-[#0f2744] mb-4">📝 إدارة المواد الدراسية</h3>
          <div className="flex gap-2 mb-4">
            <input type="text" value={newSubject} onChange={e => setNewSubject(e.target.value)} className="form-input flex-1" placeholder="اسم المادة (مثال: الكيمياء)" onKeyDown={e => e.key === 'Enter' && addSubject()} />
            <button onClick={addSubject} disabled={loading} className="btn-success whitespace-nowrap">➕ إضافة</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto">
            {subjects.map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                <span className="font-semibold">{s.name}</span>
                <button onClick={() => delSubject(s.id)} className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded">🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
